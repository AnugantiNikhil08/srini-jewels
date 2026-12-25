import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/catalog';
import { sizeKind } from '@/lib/sizes';
import ShopButtons from '@/components/ShopButtons';
export const dynamic = 'force-dynamic';
export default async function Product({ params }: { params: { id: string } }) {
  const p = await getProduct(params.id);
  if (!p) notFound();
  return (
    <>
      <h1 className="my-6">{p.name}</h1>
      <div className="flex flex-wrap gap-3 mb-6">{p.imageUrls.map((u) => <img key={u} src={u} alt={p.name} loading="lazy" className="w-64 h-64 object-cover" />)}</div>
      <p>{p.description}</p>
      <p className="my-4 font-serif text-2xl">₹{Number(p.price).toLocaleString('en-IN')} + GST</p>
      <p className="mb-8 text-[var(--muted)]">{p.purity}, {Number(p.weight)} g</p>
      <ShopButtons id={p.id} kind={sizeKind(p)} />
    </>
  );
}
