import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setLogoutHandler } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem('hhUser')) || null
  );

  const login = (userData, token) => {
    localStorage.setItem('hhUser', JSON.stringify(userData));
    localStorage.setItem('hhToken', token);
    setUser(userData);
  };

  const updateUser = (userData) => {
    const updated = { ...user, ...userData };
    localStorage.setItem('hhUser', JSON.stringify(updated));
    setUser(updated);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('hhUser');
    localStorage.removeItem('hhToken');
    setUser(null);
  }, []);

  useEffect(() => {
    setLogoutHandler(logout);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
