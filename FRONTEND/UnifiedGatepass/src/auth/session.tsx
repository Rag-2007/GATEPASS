import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { login as loginRequest } from '../api/auth';
import { BASE_URL } from '../api/client';
import {
  AppRole,
  clearTokens,
  getAccessToken,
  getRefreshToken,
  getRole,
  getUserId,
  saveTokens,
  setSessionClearedHandler,
} from './tokenStore';

interface Session {
  accessToken: string;
  refreshToken: string;
  userId: string;
  role: AppRole;
}

interface SessionContextValue {
  session: Session | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<AppRole>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function landingRoute(role: AppRole) {
  if (role === 'STUDENT') return '/passes';
  return '/dashboard';
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const restoreSession = useCallback(async () => {
    const [accessToken, refreshToken, userId, role] = await Promise.all([
      getAccessToken(), getRefreshToken(), getUserId(), getRole(),
    ]);
    if (!refreshToken || !userId || !role) {
      await clearTokens();
      setHydrated(true);
      return;
    }
    if (accessToken) {
      setSession({ accessToken, refreshToken, userId, role });
      setHydrated(true);
      return;
    }
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, refreshToken }),
      });
      if (!response.ok) throw new Error('Session refresh failed');
      const data = await response.json();
      await saveTokens(data.accessToken, data.refreshToken, data.userid, role);
      setSession({ accessToken: data.accessToken, refreshToken: data.refreshToken, userId: data.userid, role });
    } catch {
      await clearTokens();
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    setSessionClearedHandler(() => setSession(null));
    restoreSession();
    return () => setSessionClearedHandler(null);
  }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password);
    await saveTokens(result.accessToken, result.refreshToken, result.UserID, result.role);
    setSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      userId: result.UserID,
      role: result.role,
    });
    return result.role;
  }, []);

  const logout = useCallback(async () => {
    const token = await getAccessToken();
    try {
      await fetch(`${BASE_URL}/auth/logout`, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} });
    } finally {
      await clearTokens();
    }
  }, []);

  if (!hydrated) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F5F5' }}><ActivityIndicator size="large" color="#002147" /></View>;
  }

  return <SessionContext.Provider value={{ session, hydrated, login, logout }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside SessionProvider');
  return context;
}
