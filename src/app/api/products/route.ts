import { createProductSchema, productFilterSchema } from '@/features/product';
import { insertProduct, listProducts } from '@/features/product/server';
import { logger } from '@/lib/logger';

import type { NextRequest } from 'next/server';

export const GET = async (request: NextRequest): Promise<Response> => {
  const filter = productFilterSchema.parse(Object.fromEntries(request.nextUrl.searchParams));
  return Response.json(await listProducts(filter));
};

export const POST = async (request: NextRequest): Promise<Response> => {
  const body: unknown = await request.json().catch(() => null);
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: 'VALIDATION_ERROR', issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const product = await insertProduct(parsed.data);
  logger.info({ productId: product.id }, 'product.created');
  return Response.json(product, { status: 201 });
};
