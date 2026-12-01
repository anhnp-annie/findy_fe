import { findProductById } from '@/features/product/server';

export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/products/[id]'>,
): Promise<Response> => {
  const { id } = await params;
  const product = await findProductById(id);
  if (!product) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });
  return Response.json(product);
};
