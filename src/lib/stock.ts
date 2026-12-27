import type { Prisma } from '@prisma/client';
import { prisma } from './db';
import { releaseOrder } from './orders';
export const HOLD_MS = 15 * 60_000;      // cart reservation
export const PAYMENT_MS = 30 * 60_000;   // unpaid online order

// Unpaid online orders give their stock back. Runs whenever stock is checked, so no cron job is needed.
let lastSweep = 0;
export async function sweep() {
  // At most once a minute per server instance, so badge checks stay fast
  if (Date.now() - lastSweep < 60_000) return;
  lastSweep = Date.now(); await releaseUnpaid();
}
export async function releaseUnpaid() {
  const where = { status: 'Pending', paymentMethod: 'Online', paidAt: null, paymentRef: { not: null }, createdAt: { lt: new Date(Date.now() - PAYMENT_MS) } };
  const stale = await prisma.order.findMany({ where, select: { id: true }, take: 20 });
  for (const o of stale) await releaseOrder(o.id, { paidAt: null, status: 'Pending' });
}
// Locks the product row until the transaction ends, so two buyers are handled one after the other
export async function lockAvailable(tx: Prisma.TransactionClient, productId: string, userId: string) {
  await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${productId} FOR UPDATE`;
  const p = await tx.product.findUnique({ where: { id: productId } });
  if (!p || p.isOutOfStock) return { p, available: 0 };
  const held = await tx.cartItem.aggregate({ where: { productId, userId: { not: userId }, reservedUntil: { gt: new Date() } }, _sum: { quantity: true } });
  return { p, available: Math.max(0, p.stockQuantity - (held._sum.quantity || 0)) };
}
export async function availability(ids: string[], userId = '') {
  await sweep();
  const [products, carts, unpaid, own] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, stockQuantity: true, isOutOfStock: true } }),
    prisma.cartItem.groupBy({ by: ['productId'], where: { productId: { in: ids }, userId: { not: userId }, reservedUntil: { gt: new Date() } }, _sum: { quantity: true } }),
    prisma.orderItem.findMany({ where: { productId: { in: ids }, order: { status: 'Pending', paymentMethod: 'Online', paidAt: null } }, select: { productId: true } }),
    prisma.cartItem.groupBy({ by: ['productId'], where: { productId: { in: ids }, userId }, _sum: { quantity: true } }),
  ]);
  return Object.fromEntries(products.map((p) => {
    const held = carts.find((c) => c.productId === p.id)?._sum.quantity || 0;
    const available = p.isOutOfStock ? 0 : Math.max(0, p.stockQuantity - held);
    const inCart = own.find((c) => c.productId === p.id)?._sum.quantity || 0;
    return [p.id, { available, inCart, reserved: !p.isOutOfStock && available === 0 && (held > 0 || unpaid.some((u) => u.productId === p.id)) }];
  }));
}
