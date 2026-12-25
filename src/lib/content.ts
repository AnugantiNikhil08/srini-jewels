import { cache } from 'react';
import { prisma } from './db';
export const defaults: Record<string, string> = {
  store_name: 'Srini Jewellery', announcement: 'BIS hallmarked gold and certified diamonds',
  hero_title: 'Gold made for the days you remember', hero_text: 'Handcrafted bridal and daily wear.', hero_image: '', logo_image: '',
  hero_button: 'Shop the collection', visit_button: 'Book a visit', bestsellers_title: 'Bestsellers',
  categories: 'Rings, Necklaces, Earrings, Bangles, Bridal Sets, Daily Wear',
  footer_text: 'Insured shipping and easy exchange.', store_address: '', whatsapp_number: '', gst_rate: '3',
  color_accent: '#7A1F36', color_background: '#FBFAF7', color_text: '#231F1C',
};
export const policies: Record<string, string> = { shipping: 'Shipping policy', returns: 'Returns and exchange', refunds: 'Cancellation and refunds', privacy: 'Privacy policy', terms: 'Terms of service' };
for (const k in policies) defaults[`policy_${k}`] = 'This policy is being updated. Please contact the store for details.';
// cache(): layout and page share one query per request
export const getContent = cache(async () => {
  const rows = await prisma.storeSetting.findMany({ where: { key: { in: Object.keys(defaults) } }, select: { key: true, value: true } });
  return { ...defaults, ...Object.fromEntries(rows.filter((r) => r.key in defaults).map((r) => [r.key, r.value])) };
});
export const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
