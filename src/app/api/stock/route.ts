import { NextResponse } from 'next/server';
import { getUser, handle } from '@/lib/auth';
import { availability } from '@/lib/stock';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  try {
    const ids = (new URL(req.url).searchParams.get('ids') || '').split(',').filter(Boolean).slice(0, 100);
    return NextResponse.json(await availability(ids, getUser(req)?.userId), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return handle(e); }
}
