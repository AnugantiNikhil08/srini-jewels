import { prisma } from './db';
import type { Prisma } from '@prisma/client';
import { sendWhatsAppConfirmation } from './whatsapp';
import { notify } from './mail';
// Cancel once: puts stock and the coupon use back
export const releaseOrder = (id: string, extra: Prisma.OrderWhereInput = {}) => prisma.$transaction(async (tx) => {
  const r = await tx.order.updateMany({ where: { AND: [{ id, status: { not: 'Cancelled' } }, extra] }, data: { status: 'Cancelled' } });
  if (!r.count) return false;
  const o = await tx.order.findUniqueOrThrow({ where: { id }, include: { orderItems: true } });
  if (o.paidAt) await tx.order.update({ where: { id }, data: { refundStatus: 'REFUND_PENDING' } });
  for (const i of o.orderItems) await tx.product.update({ where: { id: i.productId }, data: { stockQuantity: { increment: i.quantity } } });
  if (o.couponCode) await tx.$executeRaw`UPDATE "Coupon" SET "usedCount" = GREATEST("usedCount" - 1, 0) WHERE upper(trim(code)) = ${o.couponCode}`;
  return true;
});
export async function markPaid(paymentRef: string) {
  const r = await prisma.order.updateMany({ where: { paymentRef, paidAt: null }, data: { paidAt: new Date() } });
  // Paid orders move to Confirmed
  await prisma.order.updateMany({ where: { paymentRef, status: 'Pending' }, data: { status: 'Confirmed' } });
  if (!r.count) return (await prisma.order.findFirst({ where: { paymentRef } }))?.status !== 'Cancelled';
  const o = await prisma.order.findFirstOrThrow({ where: { paymentRef } });
  // Money arrived after the order was cancelled: it has to go back
  if (o.status === 'Cancelled') await prisma.order.update({ where: { id: o.id }, data: { refundStatus: 'REFUND_PENDING' } });
  else await sendWhatsAppConfirmation(o.id);
  await notify(o.customerEmail, `Payment received for ${o.orderNumber}`, `We received ₹${Number(o.totalAmount)}. Order status: ${o.status}.`);
  return o.status !== 'Cancelled';
}
