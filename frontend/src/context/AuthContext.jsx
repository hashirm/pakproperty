'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/lib/api';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState(0);

  const refreshUnreadInquiries = async () => {
    try {
      const savedToken =
        localStorage.getItem('pakproperty_token') ||
        sessionStorage.getItem('pakproperty_token');
      if (!savedToken) {
        setUnreadInquiriesCount(0);
        return;
      }
      const res = await api.inquiries.getUnreadCount();
      if (res.success && typeof res.count === 'number') {
        setUnreadInquiriesCount(res.count);
      }
    } catch {
      // ignore transient network errors
    }
  };

  const markInquiriesAsRead = async () => {
    try {
      setUnreadInquiriesCount(0);
      await api.inquiries.markAllRead();
    } catch {
      // ignore
    }
  };

  const persistToken = (newToken, rememberMe = true) => {
    if (rememberMe) {
      localStorage.setItem('pakproperty_token', newToken);
      sessionStorage.removeItem('pakproperty_token');
    } else {
      sessionStorage.setItem('pakproperty_token', newToken);
      localStorage.removeItem('pakproperty_token');
    }
  };

  const refreshUser = async () => {
    try {
      const savedToken =
        localStorage.getItem('pakproperty_token') ||
        sessionStorage.getItem('pakproperty_token');
      if (savedToken) {
        setToken(savedToken);
        const res = await api.auth.getMe();
        if (res.success && res.user) {
          setUser(res.user);
        } else {
          logout();
        }
      }
    } catch (error) {
      console.warn('Error loading user profile:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadInquiriesCount(0);
      return;
    }
    refreshUnreadInquiries();
    const interval = setInterval(refreshUnreadInquiries, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const login = async (email, password, turnstileToken, rememberMe = true) => {
    const res = await api.auth.login({ email, password, turnstileToken, rememberMe });
    if (res.success && res.token && res.user) {
      persistToken(res.token, rememberMe);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Login failed');
    }
  };

  const googleLogin = async (credential, options = {}) => {
    const rememberMe = options.rememberMe !== undefined ? options.rememberMe : true;
    const res = await api.auth.googleLogin({ credential, ...options, rememberMe });
    if (res.success && res.token && res.user) {
      persistToken(res.token, rememberMe);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Google sign-in failed');
    }
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    if (res.success && res.token && res.user) {
      persistToken(res.token, true);
      setToken(res.token);
      setUser(res.user);
    } else {
      throw new Error(res.message || 'Registration failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('pakproperty_token');
    sessionStorage.removeItem('pakproperty_token');
    setToken(null);
    setUser(null);
    setUnreadInquiriesCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        unreadInquiriesCount,
        refreshUnreadInquiries,
        markInquiriesAsRead,
        login,
        googleLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
