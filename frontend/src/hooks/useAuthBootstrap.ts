import { useEffect, useRef } from 'react';
import { userApi } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { ApiError } from '@/utils/problemDetail';

/**
 * Hydrates authoritative user + role from GET /api/users/me on reload/initial mount.
 * Crucial because Admin seller approval upgrades CUSTOMER -> SELLER in the DB while
 * the user's existing JWT stays valid.
 */
export function useAuthBootstrap() {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const setSellerProfile = useAuthStore((s) => s.setSellerProfile);
  const setHydrated = useAuthStore((s) => s.setHydrated);
  const logout = useAuthStore((s) => s.logout);
  const hydratedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    if (!token) {
      hydratedTokenRef.current = null;
      setUser(null);
      setSellerProfile(null);
      setHydrated(true);
      return () => {
        active = false;
      };
    }

    // Skip redundant re-hydration immediately after LoginPage calls setSession()
    const currentState = useAuthStore.getState();
    if (currentState.user && currentState.isHydrated && hydratedTokenRef.current !== token) {
      hydratedTokenRef.current = token;
      return () => {
        active = false;
      };
    }

    if (hydratedTokenRef.current === token && currentState.isHydrated) {
      return () => {
        active = false;
      };
    }

    setHydrated(false);
    userApi
      .me()
      .then(async (user) => {
        if (!active) return;
        setUser(user);

        if (user.role === 'CUSTOMER' || user.role === 'SELLER') {
          try {
            const seller = await userApi.mySeller();
            if (active) setSellerProfile(seller);
          } catch (err) {
            if (active && err instanceof ApiError && err.status === 404) {
              setSellerProfile(null);
            }
          }
        } else {
          setSellerProfile(null);
        }

        if (active) {
          hydratedTokenRef.current = token;
          setHydrated(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          hydratedTokenRef.current = null;
          logout();
        } else {
          setHydrated(true);
        }
      });

    return () => {
      active = false;
    };
  }, [token, setUser, setSellerProfile, setHydrated, logout]);
}
