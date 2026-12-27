import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser } from '@/lib/auth';
import { HOLD_MS, lockAvailable } from '@/lib/stock';
import { sizeKind, sizes } from '@/lib/sizes';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const u = getUser(req); if (!u) return fail('Please sign in', 401);
  try {
    const items = await prisma.cartItem.findMany({ where: { userId: u.userId }, orderBy: { id: 'asc' },
      include: { product: { select: { id: true, name: true, price: true, category: true, imageUrls: true } } } });
    return NextResponse.json({ items });
  } catch (e) { return handle(e); }
}
// Adds to (add: true) or sets the quantity, and reserves it for 15 minutes
export async function POST(req: Request) {
  const u = getUser(req); if (!u) return fail('Please sign in', 401);
  try {
    const { productId, size = '', quantity = 1, add } = await req.json();
    if (typeof productId !== 'string' || typeof size !== 'string' || !Number.isInteger(quantity) || quantity < 1) return fail('Invalid cart item');
    if (!(await prisma.user.findUnique({ where: { id: u.userId }, select: { id: true } }))) return fail('Please sign in', 401);
    const error = await prisma.$transaction(async (tx) => {
      const { p, available } = await lockAvailable(tx, productId, u.userId);
      if (!p) return 'Product not found';
      const kind = sizeKind(p);
      if (kind ? !sizes[kind].includes(size) : size) return 'Choose a valid size';
      const mine = await tx.cartItem.findMany({ where: { userId: u.userId, productId } });
      const current = mine.find((i) => i.size === size);
      const wanted = add ? (current?.quantity || 0) + quantity : quantity;
      const others = mine.filter((i) => i.size !== size && i.reservedUntil > new Date()).reduce((t, i) => t + i.quantity, 0);
      if (wanted > 10 || wanted + others > available) return !available ? 'Out of stock or reserved in another cart'
        : `Only ${available} available${current || others ? ' — already in your cart' : ''}${available >= 10 ? ' (limit 10 per order)' : ''}`;
      const data = { quantity: wanted, reservedUntil: new Date(Date.now() + HOLD_MS) };
      await tx.cartItem.upsert({ where: { userId_productId_size: { userId: u.userId, productId, size } }, create: { userId: u.userId, productId, size, ...data }, update: data });
    }, { maxWait: 10_000, timeout: 15_000 });
    return error ? fail(error, 409) : NextResponse.json({ ok: true });
  } catch (e) { return handle(e); }
}
// ?id=... removes one line; without it the whole cart is emptied
export async function DELETE(req: Request) {
  const u = getUser(req); if (!u) return fail('Please sign in', 401);
  try {
    const id = new URL(req.url).searchParams.get('id');
    await prisma.cartItem.deleteMany({ where: { userId: u.userId, ...(id && { id }) } });
    return NextResponse.json({ ok: true });
  } catch (e) { return handle(e); }
}
