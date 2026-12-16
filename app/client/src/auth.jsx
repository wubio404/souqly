import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { api } from './api.js';
import { cart } from './util.js';

const AuthContext = createContext(null);
const CART_OWNER_KEY = 'souqly_cart_owner';

function syncCartOwner(nextUser) {
  try {
    const nextId = nextUser?.user_id != null ? String(nextUser.user_id) : null;
    const prevId = localStorage.getItem(CART_OWNER_KEY);

    if (!nextId) {
      if (prevId) {
        cart.clear();
        localStorage.removeItem(CART_OWNER_KEY);
      }
      return;
    }

    if (prevId && prevId !== nextId) {
      cart.clear();
    }
    localStorage.setItem(CART_OWNER_KEY, nextId);
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = logged out
  const lastRefreshRef = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const me = await api.get('/auth/me');
      syncCartOwner(me);
      setUser(me);
    } catch {
      syncCartOwner(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const trigger = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastRefreshRef.current < 1200) return;
      lastRefreshRef.current = now;
      refresh();
    };

    window.addEventListener('focus', trigger);
    document.addEventListener('visibilitychange', trigger);
    return () => {
      window.removeEventListener('focus', trigger);
      document.removeEventListener('visibilitychange', trigger);
    };
  }, [refresh]);

  const login = async (email, password) => {
    await api.post('/auth/login', { email, password });
    await refresh();
  };

  const signup = async (data) => {
    await api.post('/auth/signup', data);
    await refresh();
  };

  const logout = async () => {
    await api.post('/auth/logout');
    cart.clear();
    try {
      localStorage.removeItem(CART_OWNER_KEY);
    } catch {
      // ignore storage errors
    }
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, signup, logout, refresh }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireRole({ types, children }) {
  const { user } = useAuth();
  if (user === undefined) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (types && !types.includes(user.user_type)) return <Navigate to="/" replace />;
  return children;
}
