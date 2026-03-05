import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

const TOKEN_KEY = 'tj_auth_token';

/** Decode JWT payload (no signature verification — verified server-side at login time) */
const decodePayload = (token) => {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64));
  } catch {
    return null;
  }
};

const isTokenValid = (token) => {
  const p = decodePayload(token);
  return !!p && p.exp > Math.floor(Date.now() / 1000);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && isTokenValid(token)) {
      const p = decodePayload(token);
      setUser({ name: p.sub });
      setIsAuthenticated(true);
    }
    setIsLoadingAuth(false);
  }, []);

  const login = async (username, password) => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login fallito');
    localStorage.setItem(TOKEN_KEY, data.token);
    const p = decodePayload(data.token);
    setUser({ name: p.sub });
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoadingAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
