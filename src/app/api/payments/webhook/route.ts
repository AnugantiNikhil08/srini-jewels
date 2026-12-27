import { refreshStockPages } from '@/lib/revalidate';
import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { fail, handle } from '@/lib/auth';
import { markPaid } from '@/lib/orders';
// markPaid() calls sendWhatsAppConfirmation() from src/lib/whatsapp.ts, once per paid order.
// Records payments even if the customer closes the browser too early
export async function POST(req: Request) {
  try {
    const raw = await req.text(), secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const want = Buffer.from(createHmac('sha256', secret || '').update(raw).digest('hex'));
    const got = Buffer.from(req.headers.get('x-razorpay-signature') || '');
    if (!secret || got.length !== want.length || !timingSafeEqual(got, want)) return fail('Bad signature');
    const e = JSON.parse(raw);
    const ref = e.event === 'order.paid' ? e.payload?.order?.entity?.id : null;
    if (ref) { await markPaid(ref); refreshStockPages(); }
    return NextResponse.json({ ok: true });
  } catch (e) { return handle(e); }
}
