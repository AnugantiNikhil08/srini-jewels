import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { prisma } from './db';
const card = { id: true, name: true, category: true, price: true, imageUrls: true } as const;
// Cached for 60 seconds; admin changes clear it immediately
export const listProducts = unstable_cache(
  (where: Prisma.ProductWhereInput, orderBy: Prisma.ProductOrderByWithRelationInput, take: number) => prisma.product.findMany({ where, orderBy, take, select: card }),
  ['products'], { revalidate: 60, tags: ['products'] });
export const getProduct = cache((id: string) => prisma.product.findUnique({ where: { id },
  select: { id: true, name: true, category: true, description: true, price: true, imageUrls: true, purity: true, weight: true } }));
