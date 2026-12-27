import { prisma } from './db';
// Meta WhatsApp Cloud API. Other providers (Interakt, Wati, AiSensy) need a different request body.
// Approved template body: Hi {{1}}, your order {{2}} is confirmed. Items: {{3}}. Total: {{4}}. View your orders: {{5}}
const log = (msg: string) => console.log(`[whatsapp] ${msg}`);
const err = (msg: string) => console.error(`[whatsapp] ${msg}`);

export function toWhatsAppNumber(raw: string | null | undefined) {
  let n = (raw || '').replace(/\D/g, '').replace(/^0+/, '');
  if (n.length === 10) n = `91${n}`;
  return n.length >= 11 && n.length <= 15 ? n : null;
}

export async function sendWhatsAppConfirmation(orderId: string): Promise<void> {
  try {
    const { WHATSAPP_API_URL: url, WHATSAPP_API_KEY: key, WHATSAPP_FROM_NUMBER: from, SITE_URL, NEXT_PUBLIC_APP_URL } = process.env;
    const site = SITE_URL || NEXT_PUBLIC_APP_URL || '';
    const missing = [['WHATSAPP_API_URL', url], ['WHATSAPP_API_KEY', key], ['SITE_URL or NEXT_PUBLIC_APP_URL', site]].filter(([, v]) => !v).map(([k]) => k);
    if (!url || !key) return err(`not sent, missing: ${missing.join(', ')}`);
    if (missing.length) err(`warning, missing: ${missing.join(', ')}`);
    const o = await prisma.order.findUnique({ where: { id: orderId }, include: { orderItems: true, user: { select: { customerProfile: { select: { phone: true } } } } } });
    if (!o) return err(`order ${orderId} not found`);
    const to = toWhatsAppNumber(o.customerPhone) || toWhatsAppNumber(o.user?.customerProfile?.phone);
    if (!to) return err(`order ${o.orderNumber}: no valid phone number`);
    const items = o.orderItems.map((i) => `${i.productName}${i.size ? ` (size ${i.size})` : ''} x${i.quantity}`).join(', ');
    const total = `Rs ${Number(o.totalAmount).toLocaleString('en-IN')} ${o.paidAt ? 'paid' : 'to pay on delivery'}`;
    const values = [o.customerName, o.orderNumber, items, total, `${site.replace(/\/$/, '')}/orders`];
    const name = process.env.WHATSAPP_TEMPLATE_NAME || 'order_confirmation', lang = process.env.WHATSAPP_TEMPLATE_LANG || 'en';
    log(`sending ${o.orderNumber} to ...${to.slice(-4)} from ${from || '(set by API URL)'} using template ${name}/${lang}`);
    const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000), cache: 'no-store',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'template', template: { name, language: { code: lang },
        // Template values may not contain line breaks or tabs
        components: [{ type: 'body', parameters: values.map((v) => ({ type: 'text', text: v.replace(/\s+/g, ' ').slice(0, 900) })) }] } }) });
    // Phone numbers are masked in logs
    const body = (await r.text()).replace(/\d{7,}(\d{4})/g, '...$1').slice(0, 1000);
    (r.ok ? log : err)(`response ${r.status} for ${o.orderNumber}: ${body}`);
  } catch (e) { err(`request failed: ${e instanceof Error ? e.message : e}`); }
}
