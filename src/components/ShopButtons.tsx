'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signedIn, goLogin } from '@/lib/session';
import { authHeaders } from '@/lib/session-api';
import { Badge, useStock } from './Stock';
import { guides, sizes, type SizeKind } from '@/lib/sizes';
export default function ShopButtons({ id, kind }: { id: string; kind: SizeKind | null }) {
  const [wished, setWished] = useState(false);
  const [size, setSize] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const stock = useStock(id);
  const guide = useRef<HTMLDialogElement>(null);
  useEffect(() => setWished(JSON.parse(localStorage.getItem('wishlist') || '[]').includes(id)), [id]);
  const atMax = !!stock && stock.inCart > 0 && stock.inCart >= Math.min(stock.available, 10);
  async function add() {
    if (!signedIn()) { setMsg('Please login to add items to your cart'); return goLogin('cart'); }
    if (kind && !size) return setMsg('Choose a size first.');
    setBusy(true); setMsg('added'); // shown at once, corrected if the server says no
    try {
    const r = await fetch('/api/cart', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ productId: id, size, add: true }) });
    if (r.status === 401) return goLogin('cart');
    if (!r.ok) setMsg((await r.json()).error);
    } catch { setMsg('Could not add to cart. Try again.'); }
    setBusy(false);
    window.dispatchEvent(new Event('stock-changed'));
  }
  function wish() {
    const list: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
    localStorage.setItem('wishlist', JSON.stringify(wished ? list.filter((x) => x !== id) : [...list, id])); setWished(!wished);
  }
  return (
    <div className="space-y-4">
      {kind && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm">Size (required)
            <select value={size} onChange={(e) => { setSize(e.target.value); setMsg(''); }} className="input-field">
              <option value="">Choose size</option>{sizes[kind].map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <button type="button" className="underline" onClick={() => guide.current?.showModal()}>Size guide</button>
          <dialog ref={guide} className="card max-w-sm p-6">
            <h3 className="mb-3">Size guide</h3><p className="mb-4">{guides[kind]}</p>
            <button className="btn-outline" onClick={() => guide.current?.close()}>Close</button>
          </dialog>
        </div>
      )}
      <p><Badge info={stock} /></p>
      <div className="flex flex-wrap gap-3 items-center">
        {atMax ? <Link href="/cart" className="btn-primary">Added to Cart (Max Qty) · Go to Cart</Link>
          : <button className="btn-primary" disabled={busy || stock?.available === 0} onClick={add}>Add to cart</button>}
        <button className="btn-outline" aria-pressed={wished} onClick={wish}>{wished ? '♥ In wishlist' : '♡ Add to wishlist'}</button>
        <span role="status">{msg === 'added' ? <Link href="/cart" className="underline">Added. View cart</Link> : msg}</span>
      </div>
    </div>
  );
}
