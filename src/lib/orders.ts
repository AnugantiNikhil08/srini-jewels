import { prisma } from './db';
import { notify } from './mail';
// Cancel once: puts stock and the coupon use back
export const releaseOrder = (id: string) => prisma.$transaction(async (tx) => {
  const r = await tx.order.updateMany({ where: { id, status: { not: 'Cancelled' } }, data: { status: 'Cancelled' } });
  if (!r.count) return;
  const o = await tx.order.findUniqueOrThrow({ where: { id }, include: { orderItems: true } });
  for (const i of o.orderItems) await tx.product.update({ where: { id: i.productId }, data: { stockQuantity: { increment: i.quantity } } });
  if (o.couponCode) await tx.$executeRaw`UPDATE "Coupon" SET "usedCount" = GREATEST("usedCount" - 1, 0) WHERE upper(trim(code)) = ${o.couponCode}`;
});
export async function markPaid(paymentRef: string) {
  const r = await prisma.order.updateMany({ where: { paymentRef, paidAt: null }, data: { paidAt: new Date() } });
  if (!r.count) return;
  const o = await prisma.order.findFirstOrThrow({ where: { paymentRef } });
  await notify(o.customerEmail, `Payment received for ${o.orderNumber}`, `We received ₹${Number(o.totalAmount)}. Order status: ${o.status}.`);
}
