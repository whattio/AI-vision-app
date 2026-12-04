import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { fetchUser as apiFetchUser, logout as apiLogout, getToken } from './auth';
import type { WhattUser } from './auth';

interface AuthContextType {
  user: WhattUser | null;
  loading: boolean;
  setUser: (user: WhattUser | null) => void;
  refreshUser: () => Promise<WhattUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<WhattUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      if (getToken()) {
        const userData = await apiFetchUser();
        setUser(userData);
        return userData;
      }
    } catch (err) {
      console.error('Failed to fetch user session', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
    return null;
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const logout = async () => {
    await apiLogout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, setUser, refreshUser, logout }}>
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
