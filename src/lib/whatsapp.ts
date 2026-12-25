import { prisma } from './db';
// Meta WhatsApp Cloud API. Business-initiated messages must use a template approved by Meta.
// Template body, 5 variables: Hi {{1}}, your order {{2}} is confirmed. Items: {{3}}. Total: {{4}}. View your orders: {{5}}
export async function sendWhatsAppConfirmation(orderId: string): Promise<void> {
  try {
    const { WHATSAPP_API_URL: url, WHATSAPP_API_KEY: key, SITE_URL: site = '' } = process.env;
    if (!url || !key) return;
    const o = await prisma.order.findUnique({ where: { id: orderId }, include: { orderItems: true } });
    if (!o) return;
    let to = (o.customerPhone || '').replace(/\D/g, '').replace(/^0+/, '');
    if (to.length === 10) to = `91${to}`;
    if (to.length < 11) return;
    const items = o.orderItems.map((i) => `${i.productName}${i.size ? ` (size ${i.size})` : ''} x${i.quantity}`).join(', ');
    const total = `Rs ${Number(o.totalAmount).toLocaleString('en-IN')} ${o.paidAt ? 'paid' : 'to pay on delivery'}`;
    const values = [o.customerName, o.orderNumber, items, total, `${site.replace(/\/$/, '')}/orders`];
    const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(4000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'template', template: {
        name: process.env.WHATSAPP_TEMPLATE_NAME || 'order_confirmation', language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
        // Template values may not contain line breaks or tabs
        components: [{ type: 'body', parameters: values.map((v) => ({ type: 'text', text: v.replace(/\s+/g, ' ').slice(0, 900) })) }] } }) });
    if (!r.ok) console.error('WhatsApp failed', r.status, await r.text());
  } catch (e) { console.error('WhatsApp failed', e); }
}
