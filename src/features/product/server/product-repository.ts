import 'server-only';

import { EProductStatus } from '../types';

import type { TCreateProductInput } from '../schemas';
import type { IPaginatedResponse, IProduct, IProductFilter } from '../types';

export const PRODUCT_PAGE_SIZE = 5;

const SEED_PRODUCTS: IProduct[] = Array.from({ length: 12 }, (_, index) => ({
  id: `p-${index + 1}`,
  name: `Sample product ${index + 1}`,
  price: (index + 1) * 10,
  status: index % 3 === 0 ? EProductStatus.Draft : EProductStatus.Active,
  createdAt: '2026-01-01T00:00:00.000Z',
}));

/**
 * In-memory mock data source. Kept on globalThis so Route Handlers and Server Components
 * (bundled separately) share the same array. Replace with a real DB or backend API.
 */
const globalStore = globalThis as typeof globalThis & { productStore?: IProduct[] };
const getStore = (): IProduct[] => {
  globalStore.productStore ??= [...SEED_PRODUCTS];
  return globalStore.productStore;
};

export const listProducts = async ({
  page,
  q,
}: IProductFilter): Promise<IPaginatedResponse<IProduct>> => {
  const keyword = q.toLowerCase();
  const matched = getStore().filter((product) => product.name.toLowerCase().includes(keyword));
  const start = (page - 1) * PRODUCT_PAGE_SIZE;
  return {
    items: matched.slice(start, start + PRODUCT_PAGE_SIZE),
    page,
    pageSize: PRODUCT_PAGE_SIZE,
    total: matched.length,
  };
};

export const findProductById = async (id: string): Promise<IProduct | null> =>
  getStore().find((product) => product.id === id) ?? null;

export const insertProduct = async (input: TCreateProductInput): Promise<IProduct> => {
  const product: IProduct = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  getStore().unshift(product);
  return product;
};

export const resetProductStore = (): void => {
  globalStore.productStore = [...SEED_PRODUCTS];
};
