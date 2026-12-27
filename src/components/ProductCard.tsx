import Link from 'next/link';
import StockBadge from './Stock';
type Card = { id: string; name: string; category: string; price: unknown; imageUrls: string[] };
export default function ProductCard({ p }: { p: Card }) {
  return (
    <Link prefetch={true} href={`/product/${p.id}`} className="card overflow-hidden block">
      <div className="aspect-square bg-[#EFE8DC]">
        {p.imageUrls[0] && <img src={p.imageUrls[0]} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />}
      </div>
      <div className="p-4">
        <p className="text-xs text-[var(--muted)]">{p.category}</p>
        <p className="font-medium">{p.name}</p>
        <p className="font-serif text-lg">₹{Number(p.price).toLocaleString('en-IN')}</p>
        <StockBadge id={p.id} quiet />
      </div>
    </Link>
  );
}
