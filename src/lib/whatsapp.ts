export type WhatsAppOrder = { orderNumber: string; customerName: string; customerPhone: string | null; totalAmount: unknown };
export async function sendWhatsAppConfirmation(order: WhatsAppOrder): Promise<void> {
  // TODO: call Interakt / Wati / AiSensy here with an approved template, using an API key from process.env.
  // Keep errors inside this function so a failed message never breaks a payment or order.
  if (process.env.MAIL_DEBUG === '1') console.log('WHATSAPP (placeholder)', order.orderNumber);
}
