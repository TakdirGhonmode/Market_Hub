import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { cartApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { ApiError } from '@/utils/problemDetail';

export function useCart() {
  const token = useAuthStore((s) => s.token);
  const role = useAuthStore((s) => s.user?.role);

  return useQuery({
    queryKey: QUERY_KEYS.cart,
    queryFn: cartApi.view,
    enabled: Boolean(token) && role === 'CUSTOMER',
  });
}

export function useCartCount(): number {
  const { data } = useCart();
  if (!data?.items?.length) return 0;
  return data.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  return useMutation({
    mutationFn: ({ productId, quantity = 1 }: { productId: number; quantity?: number }) =>
      cartApi.add({ productId, quantity }),
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEYS.cart, updated);
      pushToast({
        variant: 'success',
        title: 'Added to cart',
        description: 'Your shopping cart has been updated.',
      });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Could not add item',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      cartApi.update(productId, quantity),
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEYS.cart, updated);
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Quantity update failed',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  return useMutation({
    mutationFn: (productId: number) => cartApi.remove(productId),
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEYS.cart, updated);
      pushToast({ variant: 'info', title: 'Item removed from cart' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Could not remove item',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  return useMutation({
    mutationFn: cartApi.clear,
    onSuccess: (updated) => {
      queryClient.setQueryData(QUERY_KEYS.cart, updated);
      pushToast({ variant: 'info', title: 'Cart cleared' });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Could not clear cart',
        description: err instanceof ApiError ? err.message : 'Please try again.',
      });
    },
  });
}
