import { listProducts } from '@/lib/catalog';
import { getContent, list } from '@/lib/content';
import ProductCard from '@/components/ProductCard';
// Search filters make this page per-request; the product query itself is cached for 60 seconds
export const revalidate = 60;
export default async function Shop({ searchParams: q }: { searchParams: Record<string, string> }) {
  const c = await getContent();
  const where: any = {};
  if (q.category) where.category = q.category;
  if (q.metalType) where.metalType = q.metalType;
  if (q.inStock) { where.stockQuantity = { gt: 0 }; where.isOutOfStock = false; }
  if (q.q) where.OR = ['name', 'description', 'category'].map((k) => ({ [k]: { contains: q.q, mode: 'insensitive' } }));
  const orderBy: any = q.sort === 'low' ? { price: 'asc' } : q.sort === 'high' ? { price: 'desc' } : { createdAt: 'desc' };
  const products = await listProducts(where, orderBy, 200);
  const select = (name: string, all: string, opts: string[][]) => (
    <select key={`${name}-${q[name]}`} name={name} defaultValue={q[name] || ''} aria-label={all} className="input-field !w-auto">
      <option value="">{all}</option>{opts.map(([v, l = v]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  return (
    <>
      <h1 className="my-6">Collection</h1>
      <form className="flex flex-wrap gap-3 items-center mb-6">
        <input key={q.q} type="search" name="q" defaultValue={q.q} placeholder="Search jewellery" aria-label="Search" className="input-field !w-auto" />
        {select('category', 'All categories', list(c.categories).map((x) => [x]))}
        {select('metalType', 'All metals', [['22K Gold'], ['18K Gold']])}
        {select('sort', 'Newest', [['low', 'Price: low to high'], ['high', 'Price: high to low']])}
        <label><input type="checkbox" name="inStock" value="1" defaultChecked={!!q.inStock} /> In stock only</label>
        <button className="btn-primary">Apply</button>
      </form>
      <p className="mb-4">{products.length ? `${products.length} products` : 'No products match. Try fewer filters.'}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </>
  );
}
