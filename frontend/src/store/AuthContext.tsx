import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

interface UserProfile {
  _id: string;
  name: string;
  nic: string;
  tel: string;
  address?: string;
  dob?: string;
  specialty?: number;
}

interface User {
  id: string;
  email: string;
  role: 'superadmin' | 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'labtech' | 'patient';
  profile: UserProfile | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  registerPatient: (data: any) => Promise<User>;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data.success) {
        setUser(response.data.user);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Failed to load current user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const { token: userToken, refreshToken, user: userData } = response.data;
        localStorage.setItem('token', userToken);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        setToken(userToken);
        setUser(userData);
        setLoading(false);
        return userData;
      }
      setLoading(false);
      throw new Error('Login failed');
    } catch (error: any) {
      setLoading(false);
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const registerPatient = async (data: any) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', data);
      if (response.data.success) {
        const { token: userToken, refreshToken, user: userData } = response.data;
        localStorage.setItem('token', userToken);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        setToken(userToken);
        setUser(userData);
        setLoading(false);
        return userData;
      }
      setLoading(false);
      throw new Error('Registration failed');
    } catch (error: any) {
      setLoading(false);
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
    setLoading(false);
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, registerPatient, logout, updateUser }}>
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
export default AuthContext;
