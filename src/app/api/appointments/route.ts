import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { notify } from '@/lib/mail';
import { allowLogin } from '@/lib/throttle';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

export async function GET(req: Request) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const s = new URL(req.url).searchParams;
    const where: any = {};
    for (const k of ['status', 'bookingType']) if (s.get(k)) where[k] = s.get(k);
    const { page, take, skip } = paging(s);
    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({ where, take, skip, orderBy: { preferredDate: 'desc' } }),
      prisma.appointment.count({ where }),
    ]);
    return NextResponse.json({ appointments, total, page, totalPages: Math.ceil(total / take) });
  } catch (e) { return handle(e); }
}
export async function POST(req: Request) {
  try {
    const { bookingType, preferredDate, preferredTime, customerName, customerEmail, customerPhone, notes, referenceImage } = await req.json();
    const date = new Date(preferredDate);
    if (!bookingType || !preferredTime || !customerName || !customerEmail || isNaN(+date)) return fail('Type, date, time, name and email are required');
    if (!(await allowLogin(`form:${String(customerEmail).toLowerCase()}`, req))) return fail('Too many requests. Try again in 15 minutes.', 429);
    const a = await prisma.appointment.create({ data: { bookingId: `BK-${Date.now()}-${Math.floor(Math.random() * 1000)}`, userId: getUser(req)?.userId, bookingType, preferredDate: date, preferredTime, customerName, customerEmail, customerPhone, notes, referenceImage } });
    await notify(customerEmail, `Appointment request ${a.bookingId}`, `${bookingType} on ${preferredDate} at ${preferredTime}. We will confirm it.`);
    return NextResponse.json(a, { status: 201 });
  } catch (e) { return handle(e); }
}
