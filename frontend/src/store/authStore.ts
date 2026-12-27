import { create } from 'zustand';
import { APP_CONFIG } from '@/constants/config';
import type { SellerView, UserView } from '@/types/api';
import { isTokenExpired } from '@/utils/jwt';

interface AuthState {
  token: string | null;
  user: UserView | null;
  sellerProfile: SellerView | null;
  isHydrated: boolean;
  setSession: (token: string, user: UserView) => void;
  setUser: (user: UserView | null) => void;
  setSellerProfile: (profile: SellerView | null) => void;
  setHydrated: (hydrated: boolean) => void;
  logout: () => void;
}

function readInitialToken(): string | null {
  try {
    const token = localStorage.getItem(APP_CONFIG.tokenStorageKey);
    if (!token || isTokenExpired(token)) {
      localStorage.removeItem(APP_CONFIG.tokenStorageKey);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: readInitialToken(),
  user: null,
  sellerProfile: null,
  isHydrated: false,

  setSession: (token, user) => {
    localStorage.setItem(APP_CONFIG.tokenStorageKey, token);
    set({ token, user, isHydrated: true });
  },

  setUser: (user) => set({ user }),

  setSellerProfile: (sellerProfile) => set({ sellerProfile }),

  setHydrated: (isHydrated) => set({ isHydrated }),

  logout: () => {
    localStorage.removeItem(APP_CONFIG.tokenStorageKey);
    set({ token: null, user: null, sellerProfile: null, isHydrated: true });
  },
}));
