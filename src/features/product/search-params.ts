import { createLoader, parseAsInteger, parseAsString } from 'nuqs/server';

/** Shared by the Server Component (loader) and Client Components (useQueryStates). */
export const productSearchParams = {
  page: parseAsInteger.withDefault(1),
  q: parseAsString.withDefault(''),
};

export const loadProductSearchParams = createLoader(productSearchParams);
