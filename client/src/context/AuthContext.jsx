import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = localStorage.getItem('wisp_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('wisp_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('wisp_token', data.token);
    setUser(data.user);
  }

  async function register(username, email, password) {
    const { data } = await api.post('/auth/register', { username, email, password });
    localStorage.setItem('wisp_token', data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem('wisp_token');
    setUser(null);
  }

  async function saveCity(city) {
    const { data } = await api.post('/auth/cities', { city });
    setUser((u) => ({ ...u, savedCities: data.savedCities }));
  }

  async function removeCity(city) {
    const { data } = await api.delete(`/auth/cities/${encodeURIComponent(city)}`);
    setUser((u) => ({ ...u, savedCities: data.savedCities }));
  }

  async function updateUnits(preferredUnits) {
    const { data } = await api.patch('/auth/preferences', { preferredUnits });
    setUser(data.user);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, saveCity, removeCity, updateUnits }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
