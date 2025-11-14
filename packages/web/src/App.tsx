import { Toaster } from '@my-billings/ui';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './core/auth/AuthContext';
import { NavigationProvider } from './core/navigation/NavigationContext';
import { toaster } from './hooks/useToast';
import { router } from './router';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
    },
  },
});

const persister = createAsyncStoragePersister({
  storage: window.localStorage,
});

function App() {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
      <AuthProvider>
        <NavigationProvider>
          <RouterProvider router={router} />
          <Toaster toaster={toaster} />
        </NavigationProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}

export default App;
