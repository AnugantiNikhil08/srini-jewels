import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getContent, list } from '@/lib/content';
import ProductCard from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
export default async function Home() {
  const featured = await prisma.product.findMany({ where: { isFeatured: true }, take: 8 });
  const c = await getContent();
  return (
    <>
      <header className="grid md:grid-cols-2 gap-10 items-center py-12 md:py-20">
        <div>
          <h1>{c.hero_title}</h1>
          <p className="my-6 text-lg">{c.hero_text}</p>
          <div className="flex flex-wrap gap-4"><Link href="/shop" className="btn-primary">{c.hero_button}</Link><Link href="/book-appointment" className="btn-outline">{c.visit_button}</Link></div>
        </div>
        {/* Arched frame, like a jewellery display niche */}
        <div className="aspect-[4/5] max-w-sm w-full mx-auto rounded-t-full overflow-hidden bg-[var(--accent)]">
          {c.hero_image && <img src={c.hero_image} alt="" className="w-full h-full object-cover" />}
        </div>
      </header>
      <div className="flex flex-wrap gap-3 justify-center mb-12">
        {list(c.categories).map((x) => <Link key={x} href={{ pathname: '/shop', query: { category: x } }} className="btn-outline">{x}</Link>)}
      </div>
      <h2 className="mb-6">{c.bestsellers_title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </>
  );
}
