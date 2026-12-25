import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin } from '@/lib/auth';
async function razorpay(path: string, body?: object) {
  const r = await fetch(`${process.env.RAZORPAY_API_URL || 'https://api.razorpay.com'}/v1/${path}`, {
    method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`, 'Content-Type': 'application/json' },
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.description || 'Razorpay request failed');
  return d;
}
// Admin approval: sends the full refund through Razorpay
export async function POST(req: Request) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const me = await prisma.user.findUnique({ where: { id: getUser(req)!.userId } });
    if (me?.role !== 'admin') return fail('Admin access required', 403);
    const id = String((await req.json()).orderId);
    // Claim the refund first, so a double click cannot refund twice
    const claim = await prisma.order.updateMany({ where: { id, refundStatus: 'REFUND_PENDING' }, data: { refundStatus: 'PROCESSING' } });
    if (!claim.count) return fail('No refund is waiting for this order', 409);
    try {
      const o = await prisma.order.findUniqueOrThrow({ where: { id } });
      const payment = (await razorpay(`orders/${o.paymentRef}/payments`)).items.find((p: any) => ['captured', 'refunded'].includes(p.status));
      if (!payment) throw new Error('No captured payment found');
      const left = payment.amount - (payment.amount_refunded || 0);
      if (left > 0) await razorpay(`payments/${payment.id}/refund`, { amount: left });
      await prisma.order.update({ where: { id }, data: { refundStatus: 'REFUNDED' } });
      return NextResponse.json({ ok: true });
    } catch (e: any) {
      await prisma.order.update({ where: { id }, data: { refundStatus: 'REFUND_PENDING' } });
      return fail(`Refund failed: ${e.message}`, 502);
    }
  } catch (e) { return handle(e); }
}
