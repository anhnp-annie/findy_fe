import 'server-only';

import { isApiError } from '@/lib';
import { serverApiClient } from '@/lib/server-api';

import type { IPaginatedResponse, IProduct, IProductFilter } from '../types';

/** Server Component reads from the backend (forwards the visitor's cookies). */
export const fetchProducts = async ({
  page,
  q,
}: IProductFilter): Promise<IPaginatedResponse<IProduct>> => {
  const query = new URLSearchParams({ page: String(page), q });
  return serverApiClient(`/products?${query.toString()}`);
};

export const fetchProductById = async (id: string): Promise<IProduct | null> => {
  try {
    return await serverApiClient<IProduct>(`/products/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isApiError(error, 404)) return null;
    throw error;
  }
};
