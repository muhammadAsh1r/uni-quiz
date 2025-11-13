'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { setAuthToken } from '@/lib/supabase';
import { signIn, signUp, signOut } from '@/lib/api/auth';
import { useRouter } from 'next/navigation';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for existing session
    const savedSession = localStorage.getItem('quiz_session');
    const savedUser = localStorage.getItem('quiz_user');

    if (savedSession && savedUser) {
      const sessionData = JSON.parse(savedSession);
      const userData = JSON.parse(savedUser);

      setSession(sessionData);
      setUser(userData);
      setAuthToken(sessionData.access_token);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data, error } = await signIn(email, password);

    if (error) {
      return { error };
    }

    setSession(data.session);
    setUser(data.user);
    setAuthToken(data.session.access_token);

    localStorage.setItem('quiz_session', JSON.stringify(data.session));
    localStorage.setItem('quiz_user', JSON.stringify(data.user));

    return { data, error: null };
  };

  const signup = async (email, password, fullName, role) => {
    const { data, error } = await signUp(email, password, fullName, role);
    return { data, error };
  };

  const logout = async () => {
    if (session) {
      await signOut(session.access_token);
    }

    localStorage.removeItem('quiz_session');
    localStorage.removeItem('quiz_user');
    setSession(null);
    setUser(null);
    setAuthToken(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};