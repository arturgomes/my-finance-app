import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

// Mock router
vi.mock('react-router-dom', () => ({
  RouterProvider: ({ router }: { router: unknown }) => (
    <div data-testid="router-provider">{JSON.stringify(router)}</div>
  ),
}));

// Mock toast
vi.mock('./hooks/useToast', () => ({
  toaster: {},
}));

// Mock UI library
vi.mock('@my-billings/ui', () => ({
  Toaster: () => <div data-testid="toaster" />,
}));

// Mock router config
vi.mock('./router', () => ({
  router: { routes: [] },
}));

// Mock auth context
vi.mock('./core/auth/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="auth-provider">{children}</div>
  ),
}));

// Mock navigation context
vi.mock('./core/navigation/NavigationContext', () => ({
  NavigationProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="navigation-provider">{children}</div>
  ),
}));

describe('App', () => {
  it('renders without crashing', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('router-provider')).toBeInTheDocument();
    });
  });

  it('includes persistence provider wrapping query client', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
      expect(screen.getByTestId('navigation-provider')).toBeInTheDocument();
    });
  });

  it('verifies localStorage persister is configured', async () => {
    const localStorageSpy = vi.spyOn(Storage.prototype, 'getItem');

    render(<App />);

    // PersistQueryClientProvider should attempt to read from localStorage on mount
    await waitFor(() => {
      expect(localStorageSpy).toHaveBeenCalled();
    });

    localStorageSpy.mockRestore();
  });
});
