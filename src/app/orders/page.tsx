'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { authHeaders } from '@/lib/session-api';
const colors: Record<string, string> = { PENDING: 'bg-amber-100 text-amber-900', CONFIRMED: 'bg-blue-100 text-blue-900', SHIPPED: 'bg-purple-100 text-purple-900', DELIVERED: 'bg-green-100 text-green-900', CANCELLED: 'bg-gray-200 text-gray-800' };
const money = (n: unknown) => `₹${Number(n).toLocaleString('en-IN')}`;
export default function MyOrders() {
  const [orders, setOrders] = useState<any[] | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const r = await fetch('/api/orders?mine=1&limit=100', { headers: authHeaders(), cache: 'no-store' });
    if (r.status === 401) location.href = '/login?next=/orders'; else if (r.ok) setOrders((await r.json()).orders); else setMsg('Could not load orders. Refresh to try again.');
  }, []);
  useEffect(() => { load(); }, [load]);
  async function cancel(o: any) {
    if (!confirm(`Cancel order ${o.orderNumber}?`)) return;
    const before = orders;
    setOrders(orders!.map((x) => (x.id === o.id ? { ...x, status: 'Cancelled' } : x))); setMsg('Cancelling…');
    const r = await fetch('/api/orders/cancel', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ orderId: o.id }) });
    if (!r.ok) { setOrders(before); setMsg((await r.json()).error); } else setMsg('Order cancelled.');
    load();
  }
  return (
    <div className="my-8 space-y-4 max-w-3xl">
      <h2>My Orders</h2>
      <p role="status">{msg}</p>
      {orders?.length === 0 && <p>No orders yet. <Link href="/shop" className="underline">Browse the collection</Link></p>}
      {orders?.map((o) => {
        const status = o.status.toUpperCase();
        const payment = o.refundStatus ? (o.refundStatus === 'REFUNDED' ? 'Refunded' : 'Refund pending') : o.paidAt ? 'Paid' : o.paymentMethod === 'Online' ? 'Not paid' : 'Cash on delivery';
        return (
          <section key={o.id} className="card p-4 space-y-3">
            <div className="flex flex-wrap gap-2 items-center">
              <p className="mr-auto font-medium">{o.orderNumber}<br /><span className="text-sm font-normal">{new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · {payment}</span></p>
              <span className={`badge ${colors[status] || 'bg-gray-100'}`}>{status}</span>
            </div>
            {o.orderItems.map((i: any) => (
              <div key={i.id} className="flex gap-3 items-center">
                <img src={i.product?.imageUrls?.[0] || '/logo.jpeg'} alt={i.productName} loading="lazy" className="w-20 h-20 object-cover rounded-lg border"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.jpeg'; }} />
                <p><Link href={`/product/${i.productId}`} className="underline">{i.productName}</Link><br />
                  <span className="text-sm">{i.size && `Size ${i.size} · `}Qty {i.quantity} · {money(i.priceAtPurchase)}</span></p>
              </div>
            ))}
            <p>{o.paidAt ? 'Total paid' : 'Order total'}: <strong>{money(o.totalAmount)}</strong></p>
            {o.trackingNumber && <p>{o.courierName}: {o.trackingNumber} {/^https?:\/\//i.test(o.trackingUrl || '') && <a href={o.trackingUrl} target="_blank" rel="noreferrer" className="underline">Track shipment</a>}</p>}
            {['PENDING', 'CONFIRMED'].includes(status) && <button className="btn-outline" onClick={() => cancel(o)}>Cancel Order</button>}
          </section>
        );
      })}
    </div>
  );
}
