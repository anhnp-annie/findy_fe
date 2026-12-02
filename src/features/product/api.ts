import { apiClient } from '@/lib';

import type { TCreateProductInput } from './schemas';
import type { IPaginatedResponse, IProduct, IProductFilter } from './types';

export const getProducts = async ({
  page,
  q,
}: IProductFilter): Promise<IPaginatedResponse<IProduct>> => {
  const query = new URLSearchParams({ page: String(page), q });
  return apiClient(`/products?${query.toString()}`);
};

export const getProductById = async (id: string): Promise<IProduct> =>
  apiClient(`/products/${encodeURIComponent(id)}`);

export const createProduct = async (input: TCreateProductInput): Promise<IProduct> =>
  apiClient('/products', { method: 'POST', body: JSON.stringify(input) });
