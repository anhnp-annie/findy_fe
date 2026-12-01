import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';

import { createProduct } from './api';
import { productKeys, productListOptions } from './queries';
import { productSearchParams } from './search-params';

export const useProductFilter = () => useQueryStates(productSearchParams);

export const useProductsQuery = () => {
  const [filter] = useProductFilter();
  return useSuspenseQuery(productListOptions(filter));
};

export const useCreateProductMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: productKeys.lists() }),
  });
};
