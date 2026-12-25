'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signedIn, goLogin } from '@/lib/session';
import { cartKey, guides, sizes, type SizeKind } from '@/lib/sizes';
export default function ShopButtons({ id, kind }: { id: string; kind: SizeKind | null }) {
  const [wished, setWished] = useState(false);
  const [size, setSize] = useState('');
  const [msg, setMsg] = useState('');
  const guide = useRef<HTMLDialogElement>(null);
  useEffect(() => setWished(JSON.parse(localStorage.getItem('wishlist') || '[]').includes(id)), [id]);
  function add() {
    if (!signedIn()) return goLogin();
    if (kind && !size) return setMsg('Choose a size first.');
    const cart = JSON.parse(localStorage.getItem('cart') || '{}'), key = cartKey(id, size);
    cart[key] = (cart[key] || 0) + 1;
    localStorage.setItem('cart', JSON.stringify(cart)); setMsg('added');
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
      <div className="flex flex-wrap gap-3 items-center">
        <button className="btn-primary" onClick={add}>Add to cart</button>
        <button className="btn-outline" aria-pressed={wished} onClick={wish}>{wished ? '♥ In wishlist' : '♡ Add to wishlist'}</button>
        <span role="status">{msg === 'added' ? <Link href="/cart" className="underline">Added. View cart</Link> : msg}</span>
      </div>
    </div>
  );
}
