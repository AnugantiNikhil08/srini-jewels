import { refreshStockPages } from '@/lib/revalidate';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser } from '@/lib/auth';
import { releaseOrder } from '@/lib/orders';
import { notify } from '@/lib/mail';
export async function POST(req: Request) {
  const u = getUser(req); if (!u) return fail('Please sign in', 401);
  try {
    const { orderId } = await req.json();
    if (typeof orderId !== 'string') return fail('orderId is required');
    if (!(await prisma.order.findFirst({ where: { id: orderId, userId: u.userId } }))) return fail('Order not found', 404);
    // Ownership and status are checked again in the same statement that cancels
    if (!(await releaseOrder(orderId, { userId: u.userId, status: { in: ['Pending', 'Confirmed'] } }))) return fail('This order can no longer be cancelled', 409);
    refreshStockPages();
    const o = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    await notify(o.customerEmail, `Order ${o.orderNumber} cancelled`, o.refundStatus ? 'Your refund is waiting for store approval.' : 'No payment was taken online.');
    return NextResponse.json({ status: o.status, refundStatus: o.refundStatus });
  } catch (e) { return handle(e); }
}
