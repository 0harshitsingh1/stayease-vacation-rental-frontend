import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  loginUser,
  logoutUser,
  refreshAccessToken,
  signupUser,
} from '../services/auth';
import { registerAuthLifecycleHandlers } from '../services/client';
import { getUserProfile } from '../services/users';
import { extractRolesFromToken } from '../utils/jwt';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../utils/tokenStore';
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
   * Calls POST /auth/logout (without Authorization header) and clears the
   * in-memory session only after the backend confirms logout (204).
   * If the request fails, the error is thrown and local state stays intact.
   */
  const logout = useCallback(async () => {
    await logoutUser();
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
