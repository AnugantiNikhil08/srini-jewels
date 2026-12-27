import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { hash } from 'bcryptjs';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin } from '@/lib/auth';
import { getContent, defaults } from '@/lib/content';
import { sendMail } from '@/lib/mail';
import { releaseOrder } from '@/lib/orders';
import { resources } from '@/lib/resources';
export const dynamic = 'force-dynamic';
type C = { params: { model: string; id?: string[] } };

// Only listed fields can be written
async function clean(model: string, body: any) {
  const data: any = {};
  for (const [k, type] of resources[model].fields) {
    const v = body[k];
    if (v === undefined) continue;
    if (type === 'password') { if (v) { if (v.length < 8) throw new SyntaxError(); data[k] = await hash(v, 12); } }
    else if (type === 'number') { if (v !== '') data[k] = Number(v); }
    else if (type === 'checkbox') data[k] = !!v;
    else if (type === 'images') data[k] = String(v).split(',').map((x) => x.trim()).filter(Boolean);
    else if (type === 'date') data[k] = v ? new Date(v) : null;
    else data[k] = k === 'email' ? String(v).toLowerCase() : v;
  }
  if (model === 'coupon') {
    if (data.code !== undefined) data.code = String(data.code).trim().toUpperCase();
    if (data.type !== undefined && !['percentage', 'fixed_amount'].includes(data.type)) throw new SyntaxError();
    if (data.value !== undefined && (!(data.value > 0) || (data.type === 'percentage' && data.value > 100))) throw new SyntaxError();
    if (body.usageLimit === '') data.usageLimit = null;
  }
  if (model === 'order' && data.trackingUrl && !/^https?:\/\//i.test(data.trackingUrl)) throw new SyntaxError();
  return data;
}

async function run(req: Request, { params: { model, id } }: C) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    // A token stays valid for days, so also check the role in the database
    const me = await prisma.user.findUnique({ where: { id: getUser(req)!.userId } });
    if (me?.role !== 'admin') return fail('Admin access required', 403);
    if (model === 'content') {
      if (req.method === 'PUT') {
        const body = await req.json();
        await prisma.$transaction(Object.keys(defaults).filter((k) => typeof body[k] === 'string').map((key) =>
          prisma.storeSetting.upsert({ where: { key }, create: { key, value: body[key] }, update: { value: body[key] } })));
        revalidatePath('/', 'layout');
      }
      return NextResponse.json(await getContent());
    }
    if (!Object.hasOwn(resources, model)) return fail('Not found', 404);
    const db = (prisma as any)[model], where = { id: id?.[0] };
    if (req.method === 'GET') {
      const rows = await db.findMany({ take: 500, ...(model === 'order' && { include: { orderItems: true }, orderBy: { createdAt: 'desc' } }) });
      return NextResponse.json(rows.map(({ password, ...r }: any) => r));
    }
    if (req.method === 'DELETE') {
      if (model === 'user' && where.id === me.id) return fail('You cannot delete yourself');
      if (model === 'order') {
        const o = await db.findUnique({ where });
        if (o?.paidAt && o.refundStatus !== 'REFUNDED') return fail('Paid orders cannot be deleted until refunded');
        if (['Pending', 'Confirmed'].includes(o?.status)) await releaseOrder(where.id!);
      }
      await db.delete({ where });
    } else {
      const data = await clean(model, await req.json());
      if (model === 'user' && where.id === me.id && data.role !== 'admin') return fail('You cannot remove your own admin role');
      const old = (model === 'order' || model === 'appointment') && where.id ? await db.findUnique({ where }) : null;
      if (model === 'order' && old?.status === 'Cancelled' && data.status !== 'Cancelled') return fail('A cancelled order cannot be reopened');
      if (model === 'order' && data.status === 'Shipped' && old?.status !== 'Shipped' && !(data.courierName && data.trackingNumber)) return fail('Enter the courier name and tracking number to mark as Shipped');
      if (model === 'order' && data.status === 'Cancelled') await releaseOrder(where.id!);
      if (req.method === 'POST') await db.create({ data }); else await db.update({ where, data });
      if (old && data.status && data.status !== old.status) await sendMail(old.customerEmail, `Update on ${old.orderNumber || old.bookingId}`, `Status is now: ${data.status}.` + (data.status === 'Shipped' && data.trackingNumber ? ` ${data.courierName}: ${data.trackingNumber} ${data.trackingUrl || ''}` : ''));
    }
    if (model === 'product' || model === 'order') { revalidateTag('products'); revalidatePath('/', 'layout'); }
    return NextResponse.json({ ok: true });
  } catch (e: any) { return e?.name === 'PrismaClientValidationError' ? fail('A required field is missing or invalid') : handle(e); }
}
export { run as GET, run as POST, run as PUT, run as DELETE };
