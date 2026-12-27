import { api } from './api';
import type {
  CategoryRequest,
  CategoryView,
  PageView,
  ProductRequest,
  ProductSearchParams,
  ProductUpdateRequest,
  ProductView,
  StockView,
} from '@/types/api';

export const categoryApi = {
  list: async () => {
    const { data } = await api.get<CategoryView[]>('/api/categories');
    return data;
  },
  get: async (id: number) => {
    const { data } = await api.get<CategoryView>(`/api/categories/${id}`);
    return data;
  },
  create: async (payload: CategoryRequest) => {
    const { data } = await api.post<CategoryView>('/api/categories', payload);
    return data;
  },
  update: async (id: number, payload: CategoryRequest) => {
    const { data } = await api.put<CategoryView>(`/api/categories/${id}`, payload);
    return data;
  },
  remove: async (id: number) => {
    await api.delete(`/api/categories/${id}`);
  },
};

export const productApi = {
  search: async (params: ProductSearchParams = {}) => {
    const { data } = await api.get<PageView<ProductView>>('/api/products', { params });
    return data;
  },
  get: async (id: number) => {
    const { data } = await api.get<ProductView>(`/api/products/${id}`);
    return data;
  },
  mine: async (page = 0, size = 20) => {
    const { data } = await api.get<PageView<ProductView>>('/api/products/mine', {
      params: { page, size },
    });
    return data;
  },
  create: async (payload: ProductRequest) => {
    const { data } = await api.post<ProductView>('/api/products', payload);
    return data;
  },
  update: async (id: number, payload: ProductUpdateRequest) => {
    const { data } = await api.put<ProductView>(`/api/products/${id}`, payload);
    return data;
  },
  deactivate: async (id: number) => {
    await api.delete(`/api/products/${id}`);
  },
};

export const inventoryApi = {
  get: async (productId: number) => {
    const { data } = await api.get<StockView>(`/api/inventory/${productId}`);
    return data;
  },
  update: async (productId: number, quantity: number) => {
    const { data } = await api.put<StockView>(`/api/inventory/${productId}`, { quantity });
    return data;
  },
};
