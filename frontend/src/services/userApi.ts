import { api } from './api';
import type {
  SellerApplyRequest,
  SellerStatus,
  SellerView,
  UpdateProfileRequest,
  UserView,
} from '@/types/api';

export const userApi = {
  me: async () => {
    const { data } = await api.get<UserView>('/api/users/me');
    return data;
  },
  updateProfile: async (payload: UpdateProfileRequest) => {
    const { data } = await api.put<UserView>('/api/users/me', payload);
    return data;
  },
  applySeller: async (payload: SellerApplyRequest) => {
    const { data } = await api.post<SellerView>('/api/sellers', payload);
    return data;
  },
  mySeller: async () => {
    const { data } = await api.get<SellerView>('/api/sellers/me');
    return data;
  },
};

export const adminUserApi = {
  listUsers: async () => {
    const { data } = await api.get<UserView[]>('/api/admin/users');
    return data;
  },
  setUserEnabled: async (id: number, enabled: boolean) => {
    const { data } = await api.patch<UserView>(`/api/admin/users/${id}`, undefined, {
      params: { enabled },
    });
    return data;
  },
  listSellers: async () => {
    const { data } = await api.get<SellerView[]>('/api/admin/sellers');
    return data;
  },
  setSellerStatus: async (id: number, status: SellerStatus) => {
    const { data } = await api.patch<SellerView>(`/api/admin/sellers/${id}`, undefined, {
      params: { status },
    });
    return data;
  },
};
