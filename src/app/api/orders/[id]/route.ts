import { refreshStockPages } from '@/lib/revalidate';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { releaseOrder } from '@/lib/orders';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const { status } = await req.json();
    if (!['Pending','Confirmed','Crafting','Shipped','Delivered','Cancelled'].includes(status)) return fail('Invalid status');
    if ((await prisma.order.findUnique({ where: { id: params.id } }))?.status === 'Cancelled') return fail('A cancelled order cannot be reopened');
    if (status === 'Cancelled') { await releaseOrder(params.id); refreshStockPages(); }
    return NextResponse.json(await prisma.order.update({ where: { id: params.id }, data: { status } }));
  } catch (e) { return handle(e); }
}
