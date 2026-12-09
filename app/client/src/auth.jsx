import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = logged out

  const refresh = () => api.get('/auth/me').then(setUser).catch(() => setUser(null));
  useEffect(() => { refresh(); }, []);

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
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireRole({ types, children }) {
  const { user } = useAuth();
  if (user === undefined) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (types && !types.includes(user.user_type)) return <Navigate to="/" replace />;
  return children;
}
