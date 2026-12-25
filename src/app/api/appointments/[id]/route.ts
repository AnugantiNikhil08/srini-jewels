import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const { status } = await req.json();
    if (!['Pending','Confirmed','Rescheduled','Completed','Cancelled'].includes(status)) return fail('Invalid status');
    return NextResponse.json(await prisma.appointment.update({ where: { id: params.id }, data: { status } }));
  } catch (e) { return handle(e); }
}
