import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  apiFetch,
  setUnauthorizedHandler,
  type AuthResponse,
  type MasteryResponse,
  type SafeUser,
} from '../api/client';

export interface MasteryMap {
  words: Record<string, number>;
  tests: Record<'builtin' | 'custom', Record<number, number>>;
}

interface AuthContextValue {
  user: SafeUser | null;
  token: string | null;
  isAuthenticated: boolean;
  mastery: MasteryMap;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  login: (loginInfo: string, password: string) => Promise<void>;
  register: (
    nickname: string,
    email: string,
    password: string,
    language: string,
  ) => Promise<void>;
  logout: (notice?: string) => void;
  updateUser: (user: SafeUser) => void;
  refreshMastery: () => Promise<void>;
}

const EMPTY_MASTERY: MasteryMap = {
  words: {},
  tests: { builtin: {}, custom: {} },
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAuth(): { user: SafeUser | null; token: string | null } {
  try {
    const token = localStorage.getItem('voclang_token');
    const rawUser = localStorage.getItem('voclang_user');
    if (!token || !rawUser) {
      localStorage.removeItem('voclang_user');
      localStorage.removeItem('voclang_token');
      return { user: null, token: null };
    }
    return { user: JSON.parse(rawUser) as SafeUser, token };
  } catch {
    localStorage.removeItem('voclang_user');
    localStorage.removeItem('voclang_token');
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readStoredAuth);
  const [user, setUser] = useState<SafeUser | null>(initial.user);
  const [token, setToken] = useState<string | null>(initial.token);
  const [mastery, setMastery] = useState<MasteryMap>(EMPTY_MASTERY);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const hydratedInitialRef = useRef(false);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  const logout = useCallback((notice?: string) => {
    localStorage.removeItem('voclang_user');
    localStorage.removeItem('voclang_token');
    setUser(null);
    setToken(null);
    setMastery(EMPTY_MASTERY);
    if (notice) {
      setSessionNotice(notice);
    }
  }, []);

  const updateUser = useCallback((nextUser: SafeUser) => {
    localStorage.setItem('voclang_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const refreshMastery = useCallback(async () => {
    if (!localStorage.getItem('voclang_token')) {
      setMastery(EMPTY_MASTERY);
      return;
    }
    try {
      const data = await apiFetch<MasteryResponse>('/mastery');
      const next: MasteryMap = { words: {}, tests: { builtin: {}, custom: {} } };
      for (const w of data.words) {
        next.words[w.word_string] = w.streak;
      }
      for (const t of data.tests) {
        next.tests[t.test_type][t.test_id] = t.streak;
      }
      setMastery(next);
    } catch {
      // 401 handled globally
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout('Your session expired. Please sign in again.');
    });
  }, [logout]);

  useEffect(() => {
    if (hydratedInitialRef.current) return;
    hydratedInitialRef.current = true;
    if (!initial.token) return;

    let active = true;
    apiFetch<SafeUser>('/auth/me')
      .then((freshUser) => {
        if (!active) return;
        updateUser(freshUser);
        void refreshMastery();
      })
      .catch(() => {
        // 401 handler clears stale sessions automatically
      });
    return () => {
      active = false;
    };
  }, [initial.token, updateUser, refreshMastery]);

  const login = useCallback(
    async (loginInfo: string, password: string) => {
      const data = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ loginInfo, password }),
      });
      localStorage.setItem('voclang_token', data.token);
      localStorage.setItem('voclang_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setSessionNotice(null);
      await refreshMastery();
    },
    [refreshMastery],
  );

  const register = useCallback(
    async (nickname: string, email: string, password: string, language: string) => {
      const data = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ nickname, email, password, language }),
      });
      localStorage.setItem('voclang_token', data.token);
      localStorage.setItem('voclang_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setSessionNotice(null);
      await refreshMastery();
    },
    [refreshMastery],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      mastery,
      sessionNotice,
      clearSessionNotice,
      login,
      register,
      logout,
      updateUser,
      refreshMastery,
    }),
    [user, token, mastery, sessionNotice, clearSessionNotice, login, register, logout, updateUser, refreshMastery],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
