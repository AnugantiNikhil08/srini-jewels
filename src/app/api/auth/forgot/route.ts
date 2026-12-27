import { NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';
import { prisma } from '@/lib/db';
import { fail, handle } from '@/lib/auth';
import { sendMail } from '@/lib/mail';
import { allowLogin } from '@/lib/throttle';
export async function POST(req: Request) {
  try {
    const email = String((await req.json()).email || '').toLowerCase();
    if (!email) return fail('Enter your email');
    const site = process.env.SITE_URL || process.env.NEXT_PUBLIC_APP_URL, key = process.env.RESEND_API_KEY, debug = process.env.MAIL_DEBUG === '1';
    if (!site || (!key && !debug)) return fail('Password reset email is not set up yet. Please contact the store.', 503);
    if (!(await allowLogin(`reset:${email}`, req))) return fail('Too many requests. Try again in 15 minutes.', 429);
    const u = await prisma.user.findUnique({ where: { email } });
    if (u) {
      // Signed with the old password hash, so the link stops working once the password changes
      const token = sign({ id: u.id }, process.env.JWT_SECRET + u.password, { expiresIn: '30m' });
      const link = `${site.replace(/\/$/, '')}/reset#${token}`;
      await sendMail(email, 'Reset your password', `Open this link within 30 minutes to set a new password:\n${link}`);
    }
    // Same answer either way, so nobody can find out which emails have accounts
    return NextResponse.json({ message: 'If that email has an account, a reset link is on its way.' });
  } catch (e) { return handle(e); }
}
