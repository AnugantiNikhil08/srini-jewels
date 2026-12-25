import Link from 'next/link';
export default function ProductCard({ p }: { p: any }) {
  return (
    <Link href={`/product/${p.id}`} className="card overflow-hidden block">
      {/* Put photos in public/products; the tint shows until then */}
      <div className="aspect-square bg-[#EFE8DC]">
        {p.imageUrls[0] && <img src={p.imageUrls[0]} alt={p.name} className="w-full h-full object-cover" />}
      </div>
      <div className="p-4">
        <p className="text-xs text-[var(--muted)]">{p.category}</p>
        <p className="font-medium">{p.name}</p>
        <p className="font-serif text-lg">₹{Number(p.price).toLocaleString('en-IN')}</p>
      </div>
    </Link>
  );
}
