import { getSessionUser } from '@/features/auth/server';
import { createProductSchema, productFilterSchema } from '@/features/product';
import { insertProduct, listProducts } from '@/features/product/server';
import { logger } from '@/lib/logger';

import type { NextRequest } from 'next/server';

export const GET = async (request: NextRequest): Promise<Response> => {
  const filter = productFilterSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
  return Response.json(await listProducts(filter));
};

export const POST = async (request: NextRequest): Promise<Response> => {
  // Route Handlers are public endpoints: re-check the session here, proxy.ts does not cover /api.
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const product = await insertProduct(parsed.data);
  logger.info({ productId: product.id, userId: user.id }, 'product.created');
  return Response.json(product, { status: 201 });
};
