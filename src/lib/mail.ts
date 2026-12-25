// Sends through Resend. A mail failure never breaks an order or booking.
export async function sendMail(to: string | null | undefined, subject: string, text: string) {
  if (!to) return;
  if (process.env.MAIL_DEBUG === '1') return console.log('MAIL', to, subject, text);
  if (!process.env.RESEND_API_KEY) return;
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }) });
    if (!r.ok) console.error('Mail failed', r.status, await r.text());
  } catch (e) { console.error('Mail failed', e); }
}
// One message to the customer, one to the store
export const notify = (customer: string | null, subject: string, text: string) =>
  Promise.all([sendMail(customer, subject, text), sendMail(process.env.STORE_EMAIL, `[Store] ${subject}`, `${text}\nCustomer: ${customer}`)]);
