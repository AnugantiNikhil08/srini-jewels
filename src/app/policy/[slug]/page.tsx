import { notFound } from 'next/navigation';
import { getContent, policies } from '@/lib/content';
export const dynamic = 'force-dynamic';
export default async function Policy({ params: { slug } }: { params: { slug: string } }) {
  if (!Object.hasOwn(policies, slug)) notFound();
  const c = await getContent();
  return <article className="max-w-2xl my-8"><h2 className="mb-6">{policies[slug]}</h2><p className="whitespace-pre-line">{c[`policy_${slug}`]}</p></article>;
}
