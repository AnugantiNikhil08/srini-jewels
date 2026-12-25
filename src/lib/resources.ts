// What the dashboard can edit: [field, input type]
type R = { label: string; title: string; create?: boolean; fields: [string, string][] };
const f = (s: string) => s.split(' ').map((x) => { const [n, t = 'text'] = x.split(':'); return [n, t] as [string, string]; });
export const resources: Record<string, R> = {
  product: { label: 'Products', title: 'name', create: true, fields: f('name slug sku category subcategory description metalType purity price:number weight:number makingCharges:number stoneCost:number stockQuantity:number imageUrls:images isFeatured:checkbox isOutOfStock:checkbox') },
  order: { label: 'Orders', title: 'orderNumber', fields: f('status:orderstatus courierName:courier trackingNumber trackingUrl customerName customerEmail customerPhone deliveryAddress notes') },
  appointment: { label: 'Appointments', title: 'customerName', fields: f('status bookingType preferredDate:date preferredTime customerName customerEmail customerPhone notes') },
  user: { label: 'Users', title: 'email', create: true, fields: f('name email role password:password') },
  coupon: { label: 'Coupons', title: 'code', create: true, fields: f('code type:coupontype value:number minOrderValue:number maxDiscount:number startsAt:date endsAt:date usageLimit:number isActive:checkbox') },
};
