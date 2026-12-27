import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

import { allowLogin, clearLogin } from '@/lib/throttle';
import { compare } from 'bcryptjs';
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return fail('Email and password are required');
    const key = String(email).toLowerCase();
    if (!(await allowLogin(key, req))) return fail('Too many attempts. Try again in 15 minutes.', 429);
    const u = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (!u || !u.password || !(await compare(password, u.password))) return fail('Invalid credentials', 401);
    await clearLogin(key);
    const token = generateToken({ userId: u.id, role: u.role, email: u.email });
    return NextResponse.json({ user: { id: u.id, name: u.name, email: u.email, role: u.role }, token });
  } catch (e) { return handle(e); }
}
