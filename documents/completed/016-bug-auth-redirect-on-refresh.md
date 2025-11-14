# Issue #016: Bug - Page Refresh Redirects to Login

**Prioridade:** P0 (Critical)
**Tipo:** Bug
**Estimativa:** 2-4 horas

## Objetivo

Fix critical authentication bug where refreshing the page redirects users to the login page, causing poor UX and data loss.

## Descrição do Problema

When users refresh the browser page while authenticated, the application redirects them back to the login page instead of maintaining their authenticated session.

**Impact:**
- 🔴 **Severity:** Critical - Breaks user experience
- 👥 **Affected Users:** All authenticated users
- 📉 **User Experience:** Forces unnecessary re-logins, data loss on forms

## Requisitos Funcionais

### Expected Behavior
- User refreshes page → stays authenticated → remains on same page
- Session persists across page refreshes
- Protected routes remain accessible after refresh

### Current Behavior
- User refreshes page → loses authentication state → redirects to `/login`
- Session token lost or not persisting
- All form data lost on refresh

## Root Cause Analysis (QPLAN)

### Potential Causes
1. **LocalStorage/SessionStorage not persisting token**
   - Check: `localStorage.getItem('token')` or `sessionStorage.getItem('token')`
   - Check: Token expiration logic

2. **Auth Context not rehydrating from storage**
   - Check: `AuthContext` initialization
   - Check: `useEffect` hook for token restoration

3. **Protected Route guard executing before token restoration**
   - Check: Route guard timing
   - Check: Initial auth state

4. **Token format/parsing issues**
   - Check: JWT validation logic
   - Check: Token decoding on app mount

### Files to Investigate
```
packages/web/src/
  contexts/
    AuthContext.tsx         # Auth state management
  hooks/
    useAuth.ts              # Auth hook
  components/
    ProtectedRoute.tsx      # Route protection logic
  lib/
    api.ts                  # API client (token headers)
    storage.ts              # Storage utilities
```

## Cenários de Teste

### Happy Path
- ✅ User logs in successfully
- ✅ User navigates to protected route
- ✅ User refreshes page
- ✅ User stays authenticated on same page
- ✅ User can continue using app normally

### Edge Cases
- ⚠️ Token expires during session (show re-login modal, not redirect)
- ⚠️ Invalid token in storage (clear and redirect)
- ⚠️ Multiple tabs open (sync auth state)
- ⚠️ Slow network on refresh (show loading state)
- ⚠️ User clears cookies/storage (expected logout)

### Error Conditions
- ❌ Expired token → show modal "Session expired, please login"
- ❌ Invalid token → clear storage → redirect to login
- ❌ Network error on token validation → retry 3x → show error

### Security Considerations
- 🔒 Token stored securely (httpOnly cookies preferred)
- 🔒 Token validated on backend before trusting
- 🔒 XSS protection (sanitize storage access)
- 🔒 CSRF protection if using cookies

## Implementação (QCODE)

### Diagnosis Steps
1. **Check token persistence**
   ```typescript
   // In AuthContext or useAuth
   useEffect(() => {
     const token = localStorage.getItem('authToken');
     console.log('Token on mount:', token);
     if (token) {
       // Validate and restore auth state
       validateAndRestoreToken(token);
     }
   }, []);
   ```

2. **Check ProtectedRoute timing**
   ```typescript
   // ProtectedRoute should wait for auth initialization
   if (isInitializing) {
     return <LoadingSpinner />;
   }
   if (!isAuthenticated) {
     return <Navigate to="/login" />;
   }
   return <Outlet />;
   ```

3. **Check API client interceptor**
   ```typescript
   // api.ts should read token from storage on every request
   api.interceptors.request.use((config) => {
     const token = localStorage.getItem('authToken');
     if (token) {
       config.headers.Authorization = `Bearer ${token}`;
     }
     return config;
   });
   ```

### Solution Pattern (Based on Similar Codebases)
```typescript
// packages/web/src/contexts/AuthContext.tsx

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;  // ← KEY: Prevent premature redirects
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isInitializing: true,  // ← Start as true
  });

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          // Validate token with backend
          const user = await api.get('/auth/me');
          setState({
            user: user.data,
            isAuthenticated: true,
            isInitializing: false,
          });
        } else {
          setState({
            user: null,
            isAuthenticated: false,
            isInitializing: false,
          });
        }
      } catch (error) {
        // Token invalid or expired
        localStorage.removeItem('authToken');
        setState({
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        });
      }
    };

    initAuth();
  }, []);

  // ... rest of context
};
```

### ProtectedRoute Implementation
```typescript
// packages/web/src/components/ProtectedRoute.tsx

export const ProtectedRoute = () => {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
```

## Arquivos a Modificar

```
packages/web/src/
  contexts/
    AuthContext.tsx         # Add isInitializing state
  components/
    ProtectedRoute.tsx      # Check isInitializing before redirect
  lib/
    api.ts                  # Ensure interceptor reads token from storage
```

## Critérios de Aceitação

1. ✅ User refreshes page → stays on same route
2. ✅ Auth state persists across refresh
3. ✅ Protected routes accessible after refresh
4. ✅ No flash of login page during token restoration
5. ✅ Token validated with backend on app mount
6. ✅ Expired token shows friendly modal (not redirect)
7. ✅ Multiple tabs stay in sync (optional: BroadcastChannel)

## Testes (QUX)

### Manual Test Scenarios
1. **Basic Refresh**
   - Login → navigate to `/dashboard` → F5 refresh
   - Expected: Stay on `/dashboard`, no logout

2. **Expired Token**
   - Manually expire token (change exp in JWT)
   - Refresh page
   - Expected: Modal "Session expired" → click to re-login

3. **Invalid Token**
   - Manually corrupt token in localStorage
   - Refresh page
   - Expected: Clear token → redirect to `/login`

4. **Multiple Tabs**
   - Open 2 tabs, login in tab 1
   - Refresh tab 2
   - Expected: Tab 2 detects auth from storage

### Automated Tests
```typescript
// AuthContext.spec.tsx
describe('AuthContext - Token Restoration', () => {
  it('should restore auth from localStorage on mount', async () => {
    localStorage.setItem('authToken', 'valid-token');
    const { result } = renderHook(() => useAuth());

    expect(result.current.isInitializing).toBe(true);

    await waitFor(() => {
      expect(result.current.isInitializing).toBe(false);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  it('should handle expired token gracefully', async () => {
    localStorage.setItem('authToken', 'expired-token');
    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
      expect(localStorage.getItem('authToken')).toBeNull();
    });
  });
});
```

## Dependências

- #003 (Autenticação e Segurança) - Base auth implementation

## Referências

- [packages/web/src/contexts/AuthContext.tsx](../../packages/web/src/contexts/AuthContext.tsx)
- [packages/web/src/components/ProtectedRoute.tsx](../../packages/web/src/components/ProtectedRoute.tsx)
- [CLAUDE.md](../../CLAUDE.md) - C-9 (Early Returns), C-10 (Guard Clauses)

---

## Status

**Status:** 🔴 TO DO
**Prioridade:** P0 - **MUST FIX IMMEDIATELY**
**Tempo Estimado:** 2-4 horas
