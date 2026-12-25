import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { fail, handle, getUser, requireAdmin } from '@/lib/auth';
export async function POST(req: Request) {
  const denied = requireAdmin(req); if (denied) return denied;
  try {
    const me = await prisma.user.findUnique({ where: { id: getUser(req)!.userId } });
    if (me?.role !== 'admin') return fail('Admin access required', 403);
    const file = (await req.formData()).get('file');
    if (!(file instanceof Blob) || file.size > 2_000_000) return fail('Choose an image under 2 MB');
    const data = Buffer.from(await file.arrayBuffer());
    // Check the file's contents, not the name or type the browser claims
    const hex = data.subarray(0, 12).toString('hex');
    const mimeType = hex.startsWith('ffd8ff') ? 'image/jpeg' : hex.startsWith('89504e47') ? 'image/png' : hex.startsWith('52494646') && hex.endsWith('57454250') ? 'image/webp' : '';
    if (!mimeType) return fail('Only JPG, PNG or WEBP images are allowed');
    const img = await prisma.image.create({ data: { data, mimeType }, select: { id: true } });
    return NextResponse.json({ url: `/api/images/${img.id}` }, { status: 201 });
  } catch (e: any) {
    if (e?.code === 'P2021' || /Image.*does not exist/.test(e?.message)) return fail('The database needs updating: run npm run setup', 500);
    console.error('Upload failed', e);
    // Admin-only route, so the real reason is safe to show
    return fail(`Server: ${e?.code || e?.name} ${String(e?.message).trim().split('\n').pop()!.slice(0, 200)}`, 500);
  }
}
