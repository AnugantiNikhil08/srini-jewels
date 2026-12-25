'use client';
import { useEffect, useState } from 'react';
import { sizeKind } from '@/lib/sizes';
import { signedIn, goLogin } from '@/lib/session';
declare const Razorpay: any;
const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export default function Cart() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [products, setProducts] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const save = (c: Record<string, number>) => { localStorage.setItem('cart', JSON.stringify(c)); setCart(c); };
  useEffect(() => {
    if (!signedIn()) return goLogin();
    const c = JSON.parse(localStorage.getItem('cart') || '{}'); setCart(c);
    const ids = Array.from(new Set(Object.keys(c).map((k) => k.split('|')[0])));
    if (ids.length) fetch(`/api/products?limit=100&ids=${ids.join(',')}`).then((r) => r.json()).then((d) => setProducts(d.products));
  }, []);
  const lines = Object.keys(cart).flatMap((key) => {
    const [id, size = ''] = key.split('|'), p = products.find((x) => x.id === id);
    return p ? [{ p, key, size, qty: cart[key], needsSize: !!sizeKind(p) && !size }] : [];
  });
  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!signedIn()) return goLogin(); setBusy(true); setMsg('');
    const token = localStorage.getItem('token');
    const res = await fetch('/api/orders', { method: 'POST', headers: (token ? { Authorization: `Bearer ${token}` } : {}) as HeadersInit,
      body: JSON.stringify({ ...Object.fromEntries(new FormData(e.currentTarget) as any), items: lines.map((l) => ({ productId: l.p.id, quantity: l.qty, size: l.size })) }) });
    if (res.status === 401) return goLogin();
    const d = await res.json(); setBusy(false);
    if (!res.ok) return setMsg(d.error);
    save({});
    const done = () => { location.href = `/order-success?id=${d.id}`; };
    if (!d.razorpay) return done();
    const pay = () => new Razorpay({ key: d.razorpay.key, order_id: d.razorpay.orderId, amount: d.razorpay.amount, currency: 'INR', name: 'Order ' + d.orderNumber,
      handler: async (r: any) => { await fetch('/api/payments/verify', { method: 'POST', body: JSON.stringify(r) }); done(); },
      modal: { ondismiss: done } }).open();
    const s = Object.assign(document.createElement('script'), { src: 'https://checkout.razorpay.com/v1/checkout.js', onload: pay, onerror: done });
    document.body.appendChild(s);
  }
  return (
    <div className="my-6 max-w-xl space-y-4">
      <h2>Cart</h2>
      {lines.map(({ p, key, size, qty, needsSize }) => (
        <div key={key} className="flex gap-3 items-center border-b pb-3">
          <span className="mr-auto">{p.name}{size && `, size ${size}`}<br />{money(Number(p.price))}
            {needsSize && <a href={`/product/${p.id}`} className="block underline">Remove this, then choose a size</a>}</span>
          <input type="number" min={1} aria-label={`Quantity of ${p.name}`} value={qty} onChange={(e) => save({ ...cart, [key]: Math.max(1, Math.floor(+e.target.value) || 1) })} className="input-field !w-20" />
          <button className="underline" onClick={() => { const { [key]: _, ...rest } = cart; save(rest); }}>Remove</button>
        </div>
      ))}
      {lines.length > 0 ? (
        <form onSubmit={checkout} className="space-y-3">
          <p>Subtotal {money(lines.reduce((t, l) => t + Number(l.p.price) * l.qty, 0))}, plus GST</p>
          {[['customerName', 'Name'], ['customerEmail', 'Email', 'email'], ['customerPhone', 'Phone', 'tel'], ['deliveryAddress', 'Delivery address'], ['couponCode', 'Coupon code (optional)']].map(([n, l, t = 'text']) => (
            <label key={n} className="block text-sm">{l}<input name={n} type={t} required={n !== 'couponCode'} className="input-field" /></label>
          ))}
          <label className="block text-sm">Payment<select name="paymentMethod" className="input-field"><option>Cash on Delivery</option><option value="Online">Pay online (UPI, card, net banking)</option></select></label>
          <button disabled={busy || lines.some((l) => l.needsSize)} className="btn-primary">Place order</button>
        </form>
      ) : <p>Your cart is empty.</p>}
      <p role="status">{msg}</p>
    </div>
  );
}
