'use client';
import { useEffect, useState } from 'react';
export default function Account() {
  const [orders, setOrders] = useState<any[] | null>(null);
  useEffect(() => {
    fetch('/api/orders', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }).then(async (r) => {
      if (!r.ok) location.href = '/login'; else setOrders((await r.json()).orders);
    });
  }, []);
  return (
    <div className="my-8 space-y-3">
      <h2>Your orders</h2>
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.map((o) => <p key={o.id} className="card p-4">{o.orderNumber}: {o.status}, ₹{Number(o.totalAmount).toLocaleString('en-IN')}</p>)}
      <button className="btn-outline" onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('cart'); location.href = '/'; }}>Sign out</button>
    </div>
  );
}
