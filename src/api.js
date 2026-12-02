import axios from 'axios';
import { auth, logout } from '@/stores/auth';

// En desarrollo se usa el proxy de Vite (/api → backend local). En producción, VITE_API_URL.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && auth.token) {
      logout();
      window.location.assign('/login?expirada=1');
    }
    return Promise.reject(err);
  },
);

/** Mensaje de error legible a partir de un error de axios. */
export function errorMsg(err, fallback = 'Ocurrió un error inesperado') {
  if (!err?.response) return 'No se pudo conectar con el servidor';
  return err.response.data?.error || fallback;
}

export default api;
