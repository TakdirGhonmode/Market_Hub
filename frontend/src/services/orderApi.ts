import { api } from './api';
import type {
  AddCartItemRequest,
  CartView,
  CheckoutRequest,
  DispatchRequest,
  OrderView,
  PaymentView,
  PayRequest,
  ReviewRequest,
  ReviewUpdateRequest,
  ReviewView,
  SellerOrderView,
  ShipmentView,
} from '@/types/api';

export const cartApi = {
  view: async () => {
    const { data } = await api.get<CartView>('/api/cart');
    return data;
  },
  add: async (payload: AddCartItemRequest) => {
    const { data } = await api.post<CartView>('/api/cart/items', payload);
    return data;
  },
  update: async (productId: number, quantity: number) => {
    const { data } = await api.put<CartView>(`/api/cart/items/${productId}`, { quantity });
    return data;
  },
  remove: async (productId: number) => {
    const { data } = await api.delete<CartView>(`/api/cart/items/${productId}`);
    return data;
  },
  clear: async () => {
    const { data } = await api.delete<CartView>('/api/cart');
    return data;
  },
};

export const orderApi = {
  checkout: async (payload: CheckoutRequest) => {
    const { data } = await api.post<OrderView>('/api/checkout', payload);
    return data;
  },
  mine: async () => {
    const { data } = await api.get<OrderView[]>('/api/orders');
    return data;
  },
  one: async (id: number) => {
    const { data } = await api.get<OrderView>(`/api/orders/${id}`);
    return data;
  },
  sellerOrders: async () => {
    const { data } = await api.get<SellerOrderView[]>('/api/orders/seller');
    return data;
  },
  adminOrders: async () => {
    const { data } = await api.get<OrderView[]>('/api/admin/orders');
    return data;
  },
  cancelSellerOrder: async (sellerOrderId: number) => {
    const { data } = await api.post<SellerOrderView>(
      `/api/orders/seller-orders/${sellerOrderId}/cancel`,
    );
    return data;
  },
  pay: async (payload: PayRequest) => {
    const { data } = await api.post<PaymentView>('/api/payments', payload);
    return data;
  },
  getPayment: async (orderId: number) => {
    const { data } = await api.get<PaymentView>(`/api/payments/order/${orderId}`);
    return data;
  },
  dispatch: async (payload: DispatchRequest) => {
    const { data } = await api.post<ShipmentView>('/api/shipments', payload);
    return data;
  },
  deliver: async (shipmentId: number) => {
    const { data } = await api.patch<ShipmentView>(`/api/shipments/${shipmentId}/deliver`);
    return data;
  },
  getShipment: async (sellerOrderId: number) => {
    const { data } = await api.get<ShipmentView>(`/api/shipments/seller-order/${sellerOrderId}`);
    return data;
  },
};

export const reviewApi = {
  listByProduct: async (productId: number) => {
    const { data } = await api.get<ReviewView[]>(`/api/reviews/product/${productId}`);
    return data;
  },
  create: async (payload: ReviewRequest) => {
    const { data } = await api.post<ReviewView>('/api/reviews', payload);
    return data;
  },
  update: async (id: number, payload: ReviewUpdateRequest) => {
    const { data } = await api.put<ReviewView>(`/api/reviews/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    await api.delete(`/api/reviews/${id}`);
  },
};
