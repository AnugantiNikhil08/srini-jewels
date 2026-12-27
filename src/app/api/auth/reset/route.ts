import { NextResponse } from 'next/server';
import { decode, verify } from 'jsonwebtoken';
import { hash } from 'bcryptjs';
import { prisma } from '@/lib/db';
import { fail, handle } from '@/lib/auth';
import { clearLogin } from '@/lib/throttle';
export async function POST(req: Request) {
  try {
    const { token, password } = await req.json();
    if (!password || password.length < 8) return fail('Use a password of 8 or more characters');
    const id = (decode(String(token)) as any)?.id;
    const u = id ? await prisma.user.findUnique({ where: { id: String(id) } }) : null;
    try { verify(String(token), process.env.JWT_SECRET + u!.password); } catch { return fail('This link is invalid or has expired'); }
    await prisma.user.update({ where: { id: u!.id }, data: { password: await hash(password, 12), emailProvenAt: new Date() } });
    await clearLogin(u!.email);
    return NextResponse.json({ message: 'Password changed. You can sign in now.' });
  } catch (e) { return handle(e); }
}
