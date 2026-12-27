'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
export default function OrderSuccess() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('id') || 'none';
    fetch(`/api/orders?mine=1&id=${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(async (r) => { if (r.status === 401) location.href = '/login'; else setData(await r.json()); });
  }, []);
  const o = data?.orders?.[0];
  if (!data) return <p className="my-8">Loading your order…</p>;
  if (!o) return <p className="my-8">Order not found. <Link href="/orders" className="underline">View My Orders</Link></p>;
  let phone = String(data.storeWhatsapp || '').replace(/\D/g, '');
  if (phone.length === 10) phone = `91${phone}`;
  const items = o.orderItems.map((i: any) => `${i.productName}${i.size ? ` (size ${i.size})` : ''} x${i.quantity}`).join(', ');
  const text = `Order ID: ${o.orderNumber}\nName: ${o.customerName}\nItems: ${items}\nTotal: ₹${Number(o.totalAmount).toLocaleString('en-IN')}`;
  const unpaid = o.paymentMethod === 'Online' && !o.paidAt;
  return (
    <div className="my-8 max-w-xl space-y-4">
      <h2>{o.status === 'Cancelled' ? (o.refundStatus ? 'Order cancelled, refund pending' : 'Order cancelled') : unpaid ? 'Order placed, payment pending' : 'Order placed'}</h2>
      <p className="whitespace-pre-line">{text}</p>
      {phone && <a className="btn-primary" target="_blank" rel="noreferrer" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`}>Order details on WhatsApp</a>}
      <p><Link href="/orders" className="underline">View My Orders</Link></p>
    </div>
  );
}
