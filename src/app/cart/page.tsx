'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { signedIn, goLogin } from '@/lib/session';
import { authHeaders } from '@/lib/session-api';
declare const Razorpay: any;
const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export default function Cart() {
  const [items, setItems] = useState<any[] | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState<Record<string, string> | null>(null);
  const api = (url: string, method = 'GET', body?: object) => fetch(url, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
  const load = useCallback(async () => {
    const r = await api('/api/cart');
    if (r.status === 401) return goLogin();
    setItems((await r.json()).items);
  }, []);
  useEffect(() => {
    if (!signedIn()) return goLogin();
    fetch('/api/profile', { headers: authHeaders() }).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then(setProfile);
    (async () => {
      // Move a cart saved by the previous version to the server, once
      const old = JSON.parse(localStorage.getItem('cart') || '{}'); localStorage.removeItem('cart');
      for (const [key, quantity] of Object.entries(old)) { const [productId, size = ''] = key.split('|'); await api('/api/cart', 'POST', { productId, size, quantity }); }
      load();
    })();
  }, [load]);
  // Changes show at once and are saved one after another in the background
  const queue = useRef(Promise.resolve());
  const [pending, setPending] = useState(0);
  const waiting = useRef(0);
  function change(next: any[], url: string, method: string, body?: object) {
    setItems(next); setMsg(''); setPending(++waiting.current);
    queue.current = queue.current.then(async () => {
      try {
        const r = await api(url, method, body);
        if (!r.ok) setMsg((await r.json()).error);
      } catch { setMsg('Could not save the change.'); }
      setPending(--waiting.current);
      if (!waiting.current) await load().catch(() => {});
    });
  }
  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!signedIn()) return goLogin();
    setBusy(true); setMsg('');
    const bought = items!;
    const res = await api('/api/orders', 'POST', { ...Object.fromEntries(new FormData(e.currentTarget) as any), items: bought.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size })) });
    if (res.status === 401) return goLogin();
    const d = await res.json(); setBusy(false);
    if (!res.ok) return setMsg(d.error);
    const done = () => { location.href = `/order-success?id=${d.id}`; };
    if (!d.razorpay) return done();
    let paid = false;
    // Payment abandoned: release the stock and put the items back in the cart
    const abandon = async () => {
      if (paid) return;
      await api('/api/orders/cancel', 'POST', { orderId: d.id });
      for (const i of bought) await api('/api/cart', 'POST', { productId: i.productId, size: i.size, quantity: i.quantity });
      setMsg('Payment not completed. Your items are still in the cart.'); load();
    };
    const pay = () => new Razorpay({ key: d.razorpay.key, order_id: d.razorpay.orderId, amount: d.razorpay.amount, currency: 'INR', name: 'Srini Jewellery', timeout: 600,
      handler: async (r: any) => { paid = true; await api('/api/payments/verify', 'POST', r); done(); },
      modal: { ondismiss: abandon } }).open();
    document.body.appendChild(Object.assign(document.createElement('script'), { src: 'https://checkout.razorpay.com/v1/checkout.js', onload: pay, onerror: abandon }));
  }
  return (
    <div className="my-6 max-w-xl space-y-4">
      <h2>Cart</h2>
      {items?.map((i) => (
        <div key={i.id} className="flex gap-3 items-center border-b pb-3">
          <img src={i.product.imageUrls[0] || '/logo.jpeg'} alt="" loading="lazy" className="w-16 h-16 object-cover rounded border" />
          <span className="mr-auto">{i.product.name}{i.size && `, size ${i.size}`}<br />{money(Number(i.product.price))}
            <span className="block text-xs">{new Date(i.reservedUntil) > new Date() ? `Held until ${new Date(i.reservedUntil).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : 'Hold expired. Others can now buy this.'}</span></span>
          <input type="number" min={1} max={10} aria-label={`Quantity of ${i.product.name}`} value={i.quantity} className="input-field !w-20"
            onChange={(e) => { const quantity = Math.floor(+e.target.value); if (quantity >= 1) change(items.map((x) => (x.id === i.id ? { ...x, quantity } : x)), '/api/cart', 'POST', { productId: i.productId, size: i.size, quantity }); }} />
          <button className="underline" onClick={() => change(items.filter((x) => x.id !== i.id), `/api/cart?id=${i.id}`, 'DELETE')}>Remove</button>
        </div>
      ))}
      {items && items.length > 0 && profile ? (
        <form onSubmit={checkout} className="space-y-3">
          <p>Subtotal {money(items.reduce((t, i) => t + Number(i.product.price) * i.quantity, 0))}, plus GST</p>
          {[['customerName', 'Name'], ['customerEmail', 'Email', 'email'], ['customerPhone', 'WhatsApp number', 'tel'], ['address', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'], ['couponCode', 'Coupon code (optional)']].map(([n, l, t = 'text']) => (
            <label key={n} className="block text-sm">{l}<input name={n} type={t} defaultValue={profile[n] || ''} required={n !== 'couponCode'} className="input-field" /></label>
          ))}
          <label className="block text-sm">Payment<select name="paymentMethod" className="input-field"><option>Cash on Delivery</option><option value="Online">Pay online (UPI, card, net banking)</option></select></label>
          <p className="text-xs">By ordering you agree to receive order updates on WhatsApp.</p>
          <button disabled={busy || pending > 0} className="btn-primary">Place order</button>
        </form>
      ) : <p>{items && !items.length ? 'Your cart is empty.' : 'Loading…'}</p>}
      <p role="status">{msg}</p>
    </div>
  );
}
