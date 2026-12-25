import { sign, verify } from 'jsonwebtoken';
import { NextResponse } from 'next/server';
export type User = { userId: string; role: string; email: string };
const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  return process.env.JWT_SECRET;
};
export const generateToken = (u: User) => sign(u, secret(), { expiresIn: '7d' });
export function getUser(req: Request): User | null {
  const h = req.headers.get('authorization');
  if (!h?.startsWith('Bearer ')) return null;
  try { return verify(h.slice(7), secret()) as User; } catch { return null; }
}
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export function requireAdmin(req: Request) {
  const u = getUser(req);
  if (!u) return fail('Unauthorized', 401);
  if (u.role !== 'admin') return fail('Admin access required', 403);
  return null;
}
export function handle(e: any) {
  if (e?.code === 'P2025') return fail('Not found', 404);
  if (e?.code === 'P2002') return fail('Already exists', 409);
  if (e?.code === 'P2003') return fail('Record is still in use', 409);
  if (e instanceof SyntaxError) return fail('Invalid JSON');
  console.error(e);
  return fail('Internal server error', 500);
}
export const paging = (s: URLSearchParams) => {
  const page = Math.max(1, parseInt(s.get('page') || '1') || 1);
  const take = Math.min(100, Math.max(1, parseInt(s.get('limit') || '20') || 20));
  return { page, take, skip: (page - 1) * take };
};
