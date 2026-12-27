import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { categoryApi, productApi, reviewApi } from '@/services';
import type { ProductSearchParams } from '@/types/api';

export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.categories,
    queryFn: categoryApi.list,
    staleTime: 60_000,
  });
}

export function useProducts(params: ProductSearchParams = {}, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.products(params as Record<string, unknown>),
    queryFn: () => productApi.search(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.product(id ?? -1),
    queryFn: () => productApi.get(id!),
    enabled: typeof id === 'number' && Number.isFinite(id) && id > 0,
  });
}

export function useProductReviews(productId: number | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.reviews(productId ?? -1),
    queryFn: () => reviewApi.listByProduct(productId!),
    enabled: typeof productId === 'number' && Number.isFinite(productId) && productId > 0,
  });
}
