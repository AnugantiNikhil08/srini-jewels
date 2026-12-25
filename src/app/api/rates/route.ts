import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export async function GET() {
  try { return NextResponse.json(await prisma.metalRate.findMany()); } catch (e) { return handle(e); }
}
export async function PUT(req: Request) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const b = await req.json();
    const rates = [['22K Gold', Number(b.rate22k)], ['18K Gold', Number(b.rate18k)], ['Silver', Number(b.rateSilver)]] as [string, number][];
    if (!rates.every(([, r]) => r > 0)) return fail('rate22k, rate18k and rateSilver must be positive numbers');
    const products = await prisma.product.findMany();
    await prisma.$transaction([
      ...rates.map(([metalType, pricePerGram]) => prisma.metalRate.upsert({ where: { metalType }, create: { metalType, pricePerGram }, update: { pricePerGram, effectiveFrom: new Date() } })),
      ...products.flatMap((p) => {
        const rate = rates.find(([m]) => m === p.metalType)?.[1];
        return rate ? [prisma.product.update({ where: { id: p.id }, data: { price: Math.round(Number(p.weight) * rate + Number(p.makingCharges) + Number(p.stoneCost)) } })] : [];
      }),
    ]);
    revalidateTag('products'); revalidatePath('/', 'layout');
    return NextResponse.json({ message: 'Rates and prices updated' });
  } catch (e) { return handle(e); }
}
