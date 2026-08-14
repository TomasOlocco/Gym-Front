import axios from 'axios';

// En desarrollo local: VUE_APP_API_URL no está definido → usamos '/api' para que el proxy de Vue CLI
// redirija las requests a localhost:3000 (ver vue.config.js, proxy '/api' → http://localhost:3000).
// En producción: VUE_APP_API_URL apunta al backend real (ej: Railway).
const baseURL = process.env.VUE_APP_API_URL || '/api';

const api = axios.create({ baseURL });

// Inyecta el tenantId en cada request.
// Antes del login: se lee de localStorage (puesto por la URL ?tenant=ID o por registro previo).
// Después del login: se lee de sessionStorage (puesto por login()).
// sessionStorage tiene prioridad porque puede contener datos más frescos post-login.
api.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(sessionStorage.getItem('auth') || '{}');
    const tenantId = auth.tenantId || localStorage.getItem('tenantId');
    if (tenantId) {
      config.headers['x-tenant-id'] = tenantId;
    }
    const token = auth.token;
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
  } catch {
    // sessionStorage/localStorage no disponible — continuar sin header
  }
  return config;
});

export default api;

