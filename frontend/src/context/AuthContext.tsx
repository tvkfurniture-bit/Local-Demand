import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { FRONTEND_CONFIG } from '../config/appConfig';
import { api, registerUnauthorizedHandler } from '../services/api';
import { AuthSession, UserProfile, UserRole } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  token: string;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  unreadNotifications: number;
  referralStats: { referralCode: string; referredSignups: number } | null;
  login: (email: string, password: string) => Promise<AuthSession>;
  register: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role: Extract<UserRole, 'Customer' | 'Provider'>;
    localityId?: string;
    referredBy?: string;
    utmSource?: string;
    utmCampaign?: string;
    businessName?: string;
    bio?: string;
    categoryIds?: string[];
    localityIds?: string[];
  }) => Promise<AuthSession>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  setUnreadNotifications: (count: number) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(FRONTEND_CONFIG.SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.token || !parsed.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      sessionStorage.removeItem(FRONTEND_CONFIG.SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveStoredSession(session: AuthSession | null): void {
  try {
    if (!session) {
      sessionStorage.removeItem(FRONTEND_CONFIG.SESSION_STORAGE_KEY);
    } else {
      sessionStorage.setItem(FRONTEND_CONFIG.SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota issues
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = readStoredSession();
  const [user, setUser] = useState<UserProfile | null>(initial ? initial.user : null);
  const [token, setToken] = useState<string>(initial ? initial.token : '');
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(Boolean(initial));
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [referralStats, setReferralStats] = useState<{
    referralCode: string;
    referredSignups: number;
  } | null>(null);

  const clearClientSession = useCallback(() => {
    saveStoredSession(null);
    setUser(null);
    setToken('');
    setUnreadNotifications(0);
    setReferralStats(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const current = readStoredSession();
    if (!current) {
      setIsAuthLoading(false);
      return;
    }
    try {
      const me = await api.getMe();
      setUser(me.user);
      setUnreadNotifications(me.unreadNotifications || 0);
      setReferralStats(me.referralStats || null);
      saveStoredSession({ ...current, user: me.user });
    } catch {
      clearClientSession();
    } finally {
      setIsAuthLoading(false);
    }
  }, [clearClientSession]);

  useEffect(() => {
    registerUnauthorizedHandler(clearClientSession);
    refreshMe();
  }, [clearClientSession, refreshMe]);

  const login = async (email: string, password: string): Promise<AuthSession> => {
    const session = await api.login({ email, password });
    saveStoredSession(session);
    setUser(session.user);
    setToken(session.token);
    // Fetch unread notification count & referral stats in background
    api
      .getMe()
      .then((me) => {
        setUnreadNotifications(me.unreadNotifications || 0);
        setReferralStats(me.referralStats || null);
      })
      .catch(() => {});
    return session;
  };

  const register: AuthContextValue['register'] = async (payload) => {
    const session = await api.register(payload);
    saveStoredSession(session);
    setUser(session.user);
    setToken(session.token);
    setReferralStats({
      referralCode: session.user.Referral_Code,
      referredSignups: 0
    });
    return session;
  };

  const logout = async (): Promise<void> => {
    const activeToken = token;
    clearClientSession();
    if (activeToken) {
      try {
        await api.logout(activeToken);
      } catch {
        // Session already cleared locally
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAuthLoading,
        unreadNotifications,
        referralStats,
        login,
        register,
        logout,
        refreshMe,
        setUnreadNotifications
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
