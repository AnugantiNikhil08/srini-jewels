import { refreshStockPages } from '@/lib/revalidate';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getContent } from '@/lib/content';
import { notify } from '@/lib/mail';
import { allowLogin } from '@/lib/throttle';
import { lockAvailable, releaseUnpaid } from '@/lib/stock';
import { sizeKind, sizes } from '@/lib/sizes';
import { sendWhatsAppConfirmation } from '@/lib/whatsapp';
import { releaseOrder } from '@/lib/orders';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export async function GET(req: Request) {
  const u = getUser(req); if (!u) return fail('Unauthorized', 401);
  try {
    const s = new URL(req.url).searchParams;
    const where: any = {};
    if (s.get('status')) where.status = s.get('status');
    if (s.get('id')) where.id = s.get('id');
    if (u.role !== 'admin' || s.get('mine')) where.userId = u.userId;
    else if (s.get('userId')) where.userId = s.get('userId');
    const { page, take, skip } = paging(s);
    const [orders, total] = await Promise.all([
      prisma.order.findMany({ where, take, skip, orderBy: { createdAt: 'desc' }, include: { orderItems: { include: { product: { select: { id: true, name: true, imageUrls: true } } } } } }),
      prisma.order.count({ where }),
    ]);
    return NextResponse.json({ orders, total, page, totalPages: Math.ceil(total / take), storeWhatsapp: (await getContent()).whatsapp_number });
  } catch (e) { return handle(e); }
}
export async function POST(req: Request) {
  try {
    const u = getUser(req);
    if (!u || !(await prisma.user.findUnique({ where: { id: u.userId } }))) return fail('Please sign in to order', 401);
    const b = await req.json();
    const { items, customerName, customerEmail, customerPhone, deliveryAddress, paymentMethod, notes } = b;
    if (!Array.isArray(items) || !items.length || !items.every((i) => i?.productId && Number.isInteger(i.quantity) && i.quantity > 0))
      return fail('Items need a productId and a positive whole quantity');
    const [address, city, state, pincode] = ['address', 'city', 'state', 'pincode'].map((k) => String(b[k] || '').trim().slice(0, 300));
    const delivery = deliveryAddress || [address, city, state, pincode].filter(Boolean).join(', ');
    if (!customerName || !customerEmail || !paymentMethod) return fail('Name, email and payment method are required');
    if (!['Cash on Delivery', 'Online'].includes(paymentMethod)) return fail('Choose a payment method');
    const key = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
    if (paymentMethod === 'Online' && !(key && secret)) return fail('Online payment is not available yet. Choose cash on delivery.');
    if (!(await allowLogin(`form:${String(customerEmail).toLowerCase()}`, req))) return fail('Too many requests. Try again in 15 minutes.', 429);
    await releaseUnpaid();
    // all or nothing: stock only drops if the order is saved
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0; const lines = [];
      for (const i of [...items].sort((a, b) => String(a.productId).localeCompare(String(b.productId)))) {
        const { available } = await lockAvailable(tx, i.productId, u.userId);
        const item = await tx.product.findUnique({ where: { id: i.productId }, select: { name: true } });
        const soldOut = `SOLD:Sorry, ${item?.name || 'this item'} just went out of stock!`;
        if (available < i.quantity) throw new Error(soldOut);
        const r = await tx.product.updateMany({ where: { id: i.productId, isOutOfStock: false, stockQuantity: { gte: i.quantity } }, data: { stockQuantity: { decrement: i.quantity } } });
        if (!r.count) throw new Error(soldOut);
        const p = await tx.product.findUniqueOrThrow({ where: { id: i.productId } });
        const kind = sizeKind(p), size = kind ? String(i.size || '') : null;
        if (kind && !sizes[kind].includes(size!)) throw new Error('SIZE');
        const total = Number(p.price) * i.quantity; subtotal += total;
        lines.push({ size, productId: p.id, productName: p.name, productSlug: p.slug, quantity: i.quantity, priceAtPurchase: p.price, metalWeight: p.weight, makingCharges: p.makingCharges, stoneCost: p.stoneCost, gstRate: p.gstRate, totalPrice: total });
      }
      let discount = 0;
      const couponCode = String(b.couponCode || '').trim().toUpperCase() || null;
      if (couponCode) {
        // One statement checks and uses the coupon, so a usage limit can't be overrun
        const [c] = await tx.$queryRaw<any[]>`UPDATE "Coupon" SET "usedCount" = "usedCount" + 1
          WHERE upper(trim(code)) = ${couponCode} AND "isActive" AND "startsAt" <= timezone('utc', now())
          AND ("endsAt" IS NULL OR "endsAt" + interval '1 day' > timezone('utc', now()))
          AND ("usageLimit" IS NULL OR "usedCount" < "usageLimit") AND "minOrderValue" <= ${subtotal}::numeric
          RETURNING type, value, "maxDiscount"`;
        if (!c) throw new Error('COUPON');
        const off = c.type === 'percentage' ? (subtotal * Number(c.value)) / 100 : Number(c.value);
        discount = Math.round(Math.min(off, Number(c.maxDiscount) || off, subtotal));
      }
      const gstAmount = Math.round((subtotal - discount) * (Number((await getContent()).gst_rate) || 0) / 100);
      await tx.cartItem.deleteMany({ where: { userId: u.userId, productId: { in: items.map((i) => i.productId) } } });
      return tx.order.create({ data: { orderNumber: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`, userId: u.userId, customerName, customerEmail, customerPhone, deliveryAddress: delivery, paymentMethod, notes, subtotal, gstAmount, discount, couponCode, totalAmount: subtotal - discount + gstAmount, orderItems: { create: lines } }, include: { orderItems: true } });
    }, { maxWait: 10_000, timeout: 20_000 });
    refreshStockPages();
    // Remember the details for next time. A failure here must not affect the order.
    const saved = Object.fromEntries(Object.entries({ phone: String(customerPhone || '').trim(), address, city, state, postalCode: pincode }).filter(([, v]) => v));
    await prisma.customerProfile.upsert({ where: { userId: u.userId }, create: { userId: u.userId, ...saved }, update: saved }).catch((e) => console.error('Profile save failed', e));
    let razorpay;
    if (paymentMethod === 'Online') {
      const amount = Math.round(Number(order.totalAmount) * 100);
      const r = await fetch(`${process.env.RAZORPAY_API_URL || 'https://api.razorpay.com'}/v1/orders`, { method: 'POST',
        headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, currency: 'INR', receipt: order.orderNumber.slice(0, 40) }) }).catch(() => null);
      if (!r?.ok) { await releaseOrder(order.id); return fail('Could not start the payment. Please try again.', 502); }
      const { id } = await r.json();
      await prisma.order.update({ where: { id: order.id }, data: { paymentRef: id } });
      razorpay = { key, orderId: id, amount };
    }
    if (paymentMethod !== 'Online') await sendWhatsAppConfirmation(order.id);
    await notify(customerEmail, `Order ${order.orderNumber} received`, `Total ₹${Number(order.totalAmount)} (${paymentMethod}).`);
    return NextResponse.json({ ...order, razorpay }, { status: 201 });
  } catch (e: any) { if (e.message?.startsWith('SOLD:')) return fail(e.message.slice(5), 409);
    return e.message === 'SIZE' ? fail('Choose a valid size for each ring, bangle or bracelet') : e.message === 'COUPON' ? fail('Coupon is invalid, expired, used up or below its minimum order') : e.message === 'STOCK' ? fail('Product unavailable or not enough stock') : handle(e); }
}
