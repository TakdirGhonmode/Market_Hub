import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryProvider, queryClient } from '@/context/QueryProvider';
import { MotionProvider, ScrollProgressBar } from '@/components/animations';
import { Toaster } from '@/components/ui';
import { setUnauthorizedHandler } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useAuthBootstrap } from '@/hooks/useAuthBootstrap';
import { AppRouter } from '@/routes/AppRouter';

function AppShell() {
  useAuthBootstrap();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      useAuthStore.getState().logout();
      queryClient.clear();
      useUiStore.getState().pushToast({
        variant: 'warning',
        title: 'Session expired',
        description: 'Please sign in again to continue.',
      });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  return (
    <>
      <ScrollProgressBar />
      <AppRouter />
      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <QueryProvider>
      <MotionProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </MotionProvider>
    </QueryProvider>
  );
}
