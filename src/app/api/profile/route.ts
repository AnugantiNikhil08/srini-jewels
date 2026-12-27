import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const u = getUser(req); if (!u) return fail('Please sign in', 401);
  try {
    const user = await prisma.user.findUnique({ where: { id: u.userId }, select: { name: true, email: true, customerProfile: { select: { phone: true, address: true, city: true, state: true, postalCode: true } } } });
    if (!user) return fail('Please sign in', 401);
    const p = user.customerProfile;
    return NextResponse.json({ customerName: user.name || '', customerEmail: user.email, customerPhone: p?.phone || '', address: p?.address || '', city: p?.city || '', state: p?.state || '', pincode: p?.postalCode || '' });
  } catch (e) { return handle(e); }
}
