import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const s = new URL(req.url).searchParams;
    const where: any = {};
    for (const k of ['category', 'metalType', 'purity']) if (s.get(k)) where[k] = s.get(k);
    if (s.get('ids')) where.id = { in: s.get('ids')!.split(',').slice(0, 100) };
    if (s.get('minPrice') || s.get('maxPrice')) where.price = { gte: Number(s.get('minPrice') || 0), lte: Number(s.get('maxPrice') || 1e12) };
    if (s.get('featuredOnly') === 'true') where.isFeatured = true;
    if (s.get('inStock') === 'true') { where.stockQuantity = { gt: 0 }; where.isOutOfStock = false; }
    const sort = ['price', 'name', 'createdAt'].includes(s.get('sortBy')!) ? s.get('sortBy')! : 'createdAt';
    const { page, take, skip } = paging(s);
    const [products, total] = await Promise.all([
      prisma.product.findMany({ where, take, skip, orderBy: { [sort]: s.get('sortOrder') === 'asc' ? 'asc' : 'desc' } }),
      prisma.product.count({ where }),
    ]);
    return NextResponse.json({ products, total, page, totalPages: Math.ceil(total / take) });
  } catch (e) { return handle(e); }
}
export async function POST(req: Request) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const b = await req.json();
    if (!b.name || !b.slug || !b.category || !b.metalType || !b.purity || !(Number(b.price) > 0)) return fail('Missing required fields');
    const { id, createdAt, updatedAt, ...d } = b;
    return NextResponse.json(await prisma.product.create({ data: { weight: 0, makingCharges: 0, stoneCost: 0, sku: `${b.slug}-SKU`.toUpperCase(), ...d } }), { status: 201 });
  } catch (e) { return handle(e); }
}
