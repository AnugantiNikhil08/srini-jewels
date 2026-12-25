import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

type C = { params: { id: string } };
export async function GET(_: Request, { params }: C) {
  try {
    const p = await prisma.product.findUnique({ where: { id: params.id } });
    return p ? NextResponse.json(p) : fail('Product not found', 404);
  } catch (e) { return handle(e); }
}
export async function PUT(req: Request, { params }: C) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const { id, createdAt, updatedAt, slug, ...data } = await req.json();
    return NextResponse.json(await prisma.product.update({ where: { id: params.id }, data }));
  } catch (e) { return handle(e); }
}
export async function DELETE(req: Request, { params }: C) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e) { return handle(e); }
}
