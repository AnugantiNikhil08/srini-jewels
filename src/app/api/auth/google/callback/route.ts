import { NextRequest, NextResponse } from 'next/server';
import { decode } from 'jsonwebtoken';
import { prisma } from '@/lib/db';
import { generateToken } from '@/lib/auth';
import { appUrl, redirectUri, safePath } from '@/lib/google';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const back = (error: string) => NextResponse.redirect(`${appUrl()}/login?error=${error}`);
  try {
    const q = req.nextUrl.searchParams;
    const saved = JSON.parse(req.cookies.get('g_state')?.value || '{}');
    if (!q.get('code') || !saved.state || q.get('state') !== saved.state) return back('google');
    const r = await fetch(process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token', { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
      body: new URLSearchParams({ code: q.get('code')!, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: redirectUri(), grant_type: 'authorization_code' }) });
    if (!r.ok) { console.error('[google] token exchange failed', r.status, await r.text()); return back('google'); }
    // The ID token comes straight from Google over HTTPS; its claims are still checked
    const c = decode((await r.json()).id_token) as any;
    if (!c || c.aud !== process.env.GOOGLE_CLIENT_ID || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.exp * 1000 < Date.now() || !c.email_verified) return back('google');
    const email = String(c.email).toLowerCase(), now = new Date();
    let user = await prisma.user.findUnique({ where: { email } });
    if (user?.role === 'admin') return back('google_admin');
    if (!user) {
      user = await prisma.user.create({ data: { email, name: c.name, image: c.picture, password: null, emailProvenAt: now, customerProfile: { create: {} } } });
    } else {
      // If nobody has proved they own this email, someone else may have set the password: remove it
      user = await prisma.user.update({ where: { id: user.id }, data: { image: c.picture, name: user.name || c.name, emailProvenAt: now, ...(!user.emailProvenAt && { password: null }) } });
    }
    const res = NextResponse.redirect(`${appUrl()}/auth/done?callbackUrl=${encodeURIComponent(safePath(saved.next))}`);
    // Handed to the browser once, then stored the same way as a password login
    res.cookies.set('g_token', generateToken({ userId: user.id, role: user.role, email: user.email }), { sameSite: 'lax', secure: appUrl().startsWith('https'), path: '/', maxAge: 60 });
    res.cookies.set('g_state', '', { path: '/api/auth/google', maxAge: 0 });
    return res;
  } catch (e) { console.error('[google]', e); return back('google'); }
}
