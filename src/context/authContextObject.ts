import { createContext } from 'react';
import type { LoginRequest, SignupRequest, UserProfile } from '../types/auth';

export interface AuthContextValue {
  user: UserProfile | null;
  roles: string[];
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  signup: (payload: SignupRequest) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
