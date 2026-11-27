import { createContext, useContext, useState, useEffect } from 'react';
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

  const logout = () => {
    localStorage.removeItem('hhUser');
    localStorage.removeItem('hhToken');
    setUser(null);
  };

  // Register the logout handler with the Axios instance so the 401 interceptor
  // can call it without importing React context directly (avoids circular deps).
  useEffect(() => {
    setLogoutHandler(logout);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
