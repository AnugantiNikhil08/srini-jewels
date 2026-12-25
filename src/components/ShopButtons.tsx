'use client';
import { useEffect, useState } from 'react';
import { signedIn, goLogin } from '@/lib/session';
import Link from 'next/link';
export default function ShopButtons({ id }: { id: string }) {
  const [wished, setWished] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => setWished(JSON.parse(localStorage.getItem('wishlist') || '[]').includes(id)), [id]);
  function add() {
    if (!signedIn()) return goLogin();
    const cart = JSON.parse(localStorage.getItem('cart') || '{}');
    cart[id] = (cart[id] || 0) + 1; localStorage.setItem('cart', JSON.stringify(cart)); setAdded(true);
  }
  function wish() {
    const list: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
    localStorage.setItem('wishlist', JSON.stringify(wished ? list.filter((x) => x !== id) : [...list, id])); setWished(!wished);
  }
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <button className="btn-primary" onClick={add}>Add to cart</button>
      <button className="btn-outline" aria-pressed={wished} onClick={wish}>{wished ? '♥ In wishlist' : '♡ Add to wishlist'}</button>
      {added && <Link href="/cart" className="underline">Added. View cart</Link>}
    </div>
  );
}
