import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoUsers, setDemoUsers] = useState({ students: [], admin: null });

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('c2c_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const data = await api.getMe();
      setUser(data.user);
      setStudent(data.student);
    } catch (err) {
      console.warn('Authentication check failed:', err.message);
      localStorage.removeItem('c2c_token');
      setUser(null);
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchDemoUsers = async () => {
    try {
      const data = await api.getDemoUsers();
      setDemoUsers(data);
    } catch (err) {
      console.warn('Could not load demo users:', err.message);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchDemoUsers();
  }, []);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('c2c_token', data.token);
    setUser(data.user);
    setStudent(data.student || null);
    return data;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    localStorage.setItem('c2c_token', data.token);
    setUser(data.user);
    setStudent(data.student);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('c2c_token');
    setUser(null);
    setStudent(null);
  };

  const switchDemoUser = async (email, password) => {
    setLoading(true);
    try {
      const data = await login(email, password);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    try {
      const data = await api.getMe();
      setUser(data.user);
      setStudent(data.student);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        student,
        loading,
        demoUsers,
        login,
        register,
        logout,
        switchDemoUser,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
