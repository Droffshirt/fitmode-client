'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from './api';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'COACH' | 'ADMIN';
  onboardingComplete: boolean;
  gender?: string;
  goal?: string;
  experienceLevel?: string;
  equipment?: string;
  trainingDays?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
  updateUser: (updatedFields: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const token = localStorage.getItem('fitmode_token');
        if (token) {
          // Fetch freshest user details from API
          const response = await api.get<{ success: boolean; data: { user: User } }>('/auth/me');
          if (response?.data?.user) {
            setUser(response.data.user);
            localStorage.setItem('fitmode_user', JSON.stringify(response.data.user));
          }
        }
      } catch (err) {
        console.error('Failed to restore auth session:', err);
        localStorage.removeItem('fitmode_token');
        localStorage.removeItem('fitmode_user');
      } finally {
        setLoading(false);
      }
    };

    bootstrapAuth();
  }, []);

  // Simple routing gatekeeper
  useEffect(() => {
    if (loading) return;

    const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password'];
    const isPublicRoute = publicRoutes.includes(pathname);

    // Helper to avoid pushing to the same route (prevents reload loops)
    const navigateTo = (target: string) => {
      if (pathname !== target) {
        router.push(target);
      }
    };

    if (!user && !isPublicRoute) {
      navigateTo('/login');
    } else if (user) {
      if (isPublicRoute) {
        if (user.role === 'COACH') {
          navigateTo('/clients');
        } else {
          if (!user.onboardingComplete) {
            navigateTo('/onboarding');
          } else {
            navigateTo('/dashboard');
          }
        }
      } else if (!user.onboardingComplete && pathname !== '/onboarding' && user.role === 'USER') {
        navigateTo('/onboarding');
      }
    }
  }, [user, loading, pathname, router]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await api.post<{ success: boolean; data: { user: User; token: string } }>('/auth/login', {
        email,
        password,
      });

      if (response?.data) {
        const { user: loggedInUser, token } = response.data;
        localStorage.setItem('fitmode_token', token);
        localStorage.setItem('fitmode_user', JSON.stringify(loggedInUser));
        setUser(loggedInUser);
        
        if (loggedInUser.role === 'COACH') {
          router.push('/clients');
        } else if (!loggedInUser.onboardingComplete) {
          router.push('/onboarding');
        } else {
          router.push('/dashboard');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, role?: string) => {
    setLoading(true);
    try {
      const response = await api.post<{ success: boolean; data: { user: User; token: string } }>('/auth/register', {
        name,
        email,
        password,
        role: role || 'USER',
      });

      if (response?.data) {
        const { user: registeredUser, token } = response.data;
        localStorage.setItem('fitmode_token', token);
        localStorage.setItem('fitmode_user', JSON.stringify(registeredUser));
        setUser(registeredUser);

        if (registeredUser.role === 'COACH') {
          router.push('/clients');
        } else {
          router.push('/onboarding');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('fitmode_token');
    localStorage.removeItem('fitmode_user');
    setUser(null);
    router.push('/login');
  };

  const updateUser = (updatedFields: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updatedFields };
      setUser(updatedUser);
      localStorage.setItem('fitmode_user', JSON.stringify(updatedUser));
    }
  };

  const refreshUser = async () => {
    try {
      const response = await api.get<{ success: boolean; data: { user: User } }>('/auth/me');
      if (response?.data?.user) {
        setUser(response.data.user);
        localStorage.setItem('fitmode_user', JSON.stringify(response.data.user));
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
