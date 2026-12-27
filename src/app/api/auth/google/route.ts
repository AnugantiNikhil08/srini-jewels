import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { appUrl, redirectUri, safePath } from '@/lib/google';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id || !process.env.GOOGLE_CLIENT_SECRET) return NextResponse.redirect(`${appUrl()}/login?error=google_setup`);
  const state = randomBytes(24).toString('hex');
  const res = NextResponse.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: id, redirect_uri: redirectUri(), response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' }));
  const next = safePath(new URL(req.url).searchParams.get('callbackUrl'));
  res.cookies.set('g_state', JSON.stringify({ state, next }), { httpOnly: true, sameSite: 'lax', secure: appUrl().startsWith('https'), path: '/api/auth/google', maxAge: 600 });
  return res;
}
