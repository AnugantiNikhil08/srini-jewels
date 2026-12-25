'use client';
import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
export default function Wishlist() {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    const ids: string[] = JSON.parse(localStorage.getItem('wishlist') || '[]');
    if (!ids.length) return setItems([]);
    fetch(`/api/products?limit=100&ids=${ids.join(',')}`).then((r) => r.json()).then((d) => setItems(d.products));
  }, []);
  return (
    <div className="my-6">
      <h2 className="mb-6">Wishlist</h2>
      {items?.length === 0 && <p>Nothing saved yet. Open a product and add it to your wishlist.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{items?.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
  );
}
