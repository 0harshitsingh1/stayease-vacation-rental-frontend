import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loginUser, refreshAccessToken, signupUser } from '../api/auth';
import { registerAuthLifecycleHandlers } from '../api/client';
import { getUserProfile } from '../api/users';
import { extractRolesFromToken } from '../lib/jwt';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../lib/tokenStore';
import type { LoginRequest, SignupRequest, UserProfile } from '../types/auth';
import { AuthContext, type AuthContextValue } from './authContextObject';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    clearAccessToken();
    setUser(null);
    setRoles([]);
  }, []);

  useEffect(() => {
    registerAuthLifecycleHandlers({
      onTokenRefreshed: (newToken) => {
        setRoles(extractRolesFromToken(newToken));
      },
      onAuthFailure: () => {
        setUser(null);
        setRoles([]);
      },
    });

    return () => {
      registerAuthLifecycleHandlers({});
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function restoreSession() {
      try {
        const token = await refreshAccessToken();
        if (isCancelled) return;
        setRoles(extractRolesFromToken(token));

        const profile = await getUserProfile();
        if (isCancelled) return;
        setUser(profile);
      } catch {
        if (!isCancelled) {
          clearSession();
        }
      } finally {
        if (!isCancelled) {
          setIsInitializing(false);
        }
      }
    }

    void restoreSession();

    return () => {
      isCancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(
    async (payload: LoginRequest) => {
      const { accessToken } = await loginUser(payload);
      setAccessToken(accessToken);
      setRoles(extractRolesFromToken(accessToken));

      try {
        const profile = await getUserProfile();
        setUser(profile);
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession],
  );

  const signup = useCallback(async (payload: SignupRequest) => {
    return signupUser(payload);
  }, []);

  /**
   * Clears the in-memory access token and local auth state.
   *
   * Limitation: the backend does not expose a logout endpoint, so the
   * HttpOnly refreshToken cookie remains in the browser until it expires.
   * Reloading the page after logging out may restore the session via
   * POST /auth/refresh while that cookie is still valid.
   */
  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const profile = await getUserProfile();
    const currentToken = getAccessToken();
    if (currentToken) {
      setRoles(extractRolesFromToken(currentToken));
    }
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      roles,
      isAuthenticated: user !== null,
      isInitializing,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, roles, isInitializing, login, signup, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
