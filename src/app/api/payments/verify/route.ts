import { refreshStockPages } from '@/lib/revalidate';
import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { fail, handle } from '@/lib/auth';
import { markPaid } from '@/lib/orders';
export async function POST(req: Request) {
  try {
    const b = await req.json(), secret = process.env.RAZORPAY_KEY_SECRET;
    const want = Buffer.from(createHmac('sha256', secret || '').update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest('hex'));
    const got = Buffer.from(String(b.razorpay_signature));
    if (!secret || got.length !== want.length || !timingSafeEqual(got, want)) return fail('Payment could not be verified');
    const active = await markPaid(String(b.razorpay_order_id));
    refreshStockPages();
    if (!active) return fail('This order was cancelled and the stock released. Your payment will be refunded.', 409);
    return NextResponse.json({ ok: true });
  } catch (e) { return handle(e); }
}
