import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Attach the current session token to API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hhToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext registers its logout callback without creating a circular import.
let logoutHandler = null;

export const setLogoutHandler = (handler) => {
  logoutHandler = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (logoutHandler) logoutHandler();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
