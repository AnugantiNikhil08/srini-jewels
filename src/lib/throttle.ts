import { prisma } from './db';
// Counts attempts in the database, so the limit holds across restarts and servers.
// The count is raised before the password check, so parallel guesses can't slip through.
async function hit(key: string) {
  const r = await prisma.$queryRaw<{ value: string }[]>`
    INSERT INTO "StoreSetting" AS s (id, key, value, "updatedAt") VALUES (${key}, ${key}, '1', timezone('utc', now()))
    ON CONFLICT (key) DO UPDATE SET
      value = CASE WHEN s."updatedAt" < timezone('utc', now()) - interval '15 minutes' THEN '1' ELSE (s.value::int + 1)::text END,
      "updatedAt" = CASE WHEN s."updatedAt" < timezone('utc', now()) - interval '15 minutes' THEN timezone('utc', now()) ELSE s."updatedAt" END
    RETURNING value`;
  return Number(r[0].value);
}
// 5 tries per email from one address, 20 per email overall, per 15 minutes
export async function allowLogin(email: string, req: Request) {
  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  if ((await hit(`lock:${email}:${ip}`)) > 5) return false;
  return (await hit(`lock:${email}`)) <= 20;
}
export const clearLogin = (email: string) => prisma.storeSetting.deleteMany({ where: { key: { startsWith: `lock:${email}` } } });
