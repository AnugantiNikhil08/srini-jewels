'use client';
import { useCallback, useEffect, useState } from 'react';
type Order = { id: string; orderNumber: string; status: string; totalAmount: string; refundStatus?: string; courierName?: string; trackingNumber?: string; trackingUrl?: string;
  orderItems: { id: string; productName: string; size?: string; quantity: number }[] };
export default function Account() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [msg, setMsg] = useState('');
  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });
  const load = useCallback(async () => {
    const r = await fetch('/api/orders?mine=1', { headers: headers() });
    if (!r.ok) location.href = '/login?next=/account'; else setOrders((await r.json()).orders);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function cancel(o: Order) {
    if (!confirm(`Cancel order ${o.orderNumber}?`)) return;
    const r = await fetch('/api/orders/cancel', { method: 'POST', headers: headers(), body: JSON.stringify({ orderId: o.id }) });
    setMsg(r.ok ? 'Order cancelled.' : (await r.json()).error); load();
  }
  return (
    <div className="my-8 space-y-3">
      <h2>My Orders</h2>
      <p role="status">{msg}</p>
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.map((o) => (
        <div key={o.id} className="card p-4 space-y-2">
          <p className="font-medium">{o.orderNumber}: {o.status}, ₹{Number(o.totalAmount).toLocaleString('en-IN')}</p>
          {o.orderItems.map((i) => <p key={i.id}>{i.productName}{i.size && `, size ${i.size}`} × {i.quantity}</p>)}
          {o.refundStatus && <p>Refund: {o.refundStatus === 'REFUNDED' ? 'sent' : 'waiting for store approval'}</p>}
          {o.trackingNumber && (
            <p>{o.courierName}: {o.trackingNumber} {o.trackingUrl && /^https?:\/\//i.test(o.trackingUrl) && <a href={o.trackingUrl} target="_blank" rel="noreferrer" className="underline">Track shipment</a>}</p>
          )}
          {['Pending', 'Confirmed'].includes(o.status) && <button className="btn-outline" onClick={() => cancel(o)}>Cancel Order</button>}
        </div>
      ))}
      <button className="btn-outline" onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('cart'); location.href = '/'; }}>Sign out</button>
    </div>
  );
}
