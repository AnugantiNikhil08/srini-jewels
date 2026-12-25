import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const url = process.env.DATABASE_URL || '';
if (url.includes('.neon.tech') && !url.includes('-pooler.')) console.warn('DATABASE_URL is not the pooled Neon connection string (-pooler.)');
// One shared client (survives hot reload)
const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
if (process.env.NODE_ENV !== 'production') g.prisma = prisma;
