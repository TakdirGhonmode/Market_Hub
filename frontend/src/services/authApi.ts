import { api } from './api';
import type { AuthResponse, HealthResponse, LoginRequest, RegisterRequest, UserView } from '@/types/api';

export const healthApi = {
  check: async () => {
    const { data } = await api.get<HealthResponse>('/api/health');
    return data;
  },
};

export const authApi = {
  register: async (payload: RegisterRequest) => {
    const { data } = await api.post<UserView>('/api/auth/register', payload);
    return data;
  },
  login: async (payload: LoginRequest) => {
    const { data } = await api.post<AuthResponse>('/api/auth/login', payload);
    return data;
  },
};
