import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin, generateToken, paging } from '@/lib/auth';

import { hash } from 'bcryptjs';
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || password.length < 8) return fail('Name, email and a password of 8+ characters are required');
    // role is never taken from the request
    const u = await prisma.user.create({ data: { name, email: String(email).toLowerCase(), password: await hash(password, 12), customerProfile: { create: {} } } });
    const token = generateToken({ userId: u.id, role: u.role, email: u.email });
    return NextResponse.json({ user: { id: u.id, name, email: u.email, role: u.role }, token }, { status: 201 });
  } catch (e) { return handle(e); }
}
