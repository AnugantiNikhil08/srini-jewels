'use client';
import { useState } from 'react';
type Field = [name: string, label: string, type?: string];
export default function ApiForm({ url, fields, button, extra }: { url: string; fields: Field[]; button: string; extra?: object }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    const form = e.currentTarget;
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(localStorage.getItem('token') && { Authorization: `Bearer ${localStorage.getItem('token')}` }) } as HeadersInit, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), ...extra }) });
      const d = await res.json();
      if (res.ok) { form.reset(); setMsg(`Received. Reference: ${d.orderNumber || d.bookingId}` + (d.totalAmount ? `. Total ₹${Number(d.totalAmount).toLocaleString('en-IN')}, discount ₹${Number(d.discount).toLocaleString('en-IN')}` : '')); } else setMsg(d.error);
    } catch { setMsg('Could not reach the server. Try again.'); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-3 max-w-md">
      {fields.map(([n, label, type = 'text']) => (
        <label key={n} className="block text-sm">{label}
          <input name={n} type={type} required={!label.includes('optional')} className="input-field" />
        </label>
      ))}
      <button disabled={busy} className="btn-primary">{button}</button>
      <p role="status">{msg}</p>
    </form>
  );
}
