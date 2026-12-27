import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  durationMs?: number;
}

interface UiState {
  searchOpen: boolean;
  mobileMenuOpen: boolean;
  sidebarCollapsed: boolean;
  toasts: ToastItem[];
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

let toastCounter = 0;

export const useUiStore = create<UiState>((set, get) => ({
  searchOpen: false,
  mobileMenuOpen: false,
  sidebarCollapsed: false,
  toasts: [],

  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${++toastCounter}`;
    const duration = toast.durationMs ?? 4200;
    set((s) => ({ toasts: [...s.toasts.slice(-4), { ...toast, id }] }));
    if (duration > 0) {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, duration);
    }
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  clearToasts: () => set({ toasts: [] }),
}));
