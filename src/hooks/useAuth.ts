// src/hooks/useAuth.ts
import { useState, useEffect, useCallback } from 'react';
import { getMe, getToken, removeToken, setToken } from '../api';
import type { AdminUser } from '../types';

export function useAuth() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    if (!getToken()) { setLoading(false); return; }
    try {
      const data = await getMe();
      if (data.user.role !== 'admin') {
        removeToken();
        setUser(null);
      } else {
        setUser(data.user as AdminUser);
      }
    } catch {
      removeToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  const login = (token: string, userData: AdminUser) => {
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  return { user, loading, login, logout };
}
