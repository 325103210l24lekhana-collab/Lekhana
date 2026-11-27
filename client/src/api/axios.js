import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// --- Request interceptor: attach Bearer token ---
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hhToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- Module-level logout handler ---
// AuthContext registers its logout() via setLogoutHandler() inside a useEffect.
// This avoids importing React context into a plain JS module (no circular deps).
let _logoutHandler = null;

export const setLogoutHandler = (fn) => {
  _logoutHandler = fn;
};

// --- Response interceptor: handle 401 globally ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (_logoutHandler) _logoutHandler();
      // Redirect to login; use window.location so this works outside React tree
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
