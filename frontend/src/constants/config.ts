export const APP_CONFIG = {
  name: import.meta.env.VITE_APP_NAME || 'MarketHub',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, ''),
  currency: import.meta.env.VITE_DEFAULT_CURRENCY || 'INR',
  tokenStorageKey: 'markethub.auth.token',
  requestTimeoutMs: 60_000,
  defaultPageSize: 12,
  maxPageSize: 100,
} as const;
