import api from './api';

export const obtenerLibroCuentas = (params = {}) =>
  api.get('/LibroCuentas', { params });

export const obtenerResumenMensual = (meses = 6) =>
  api.get('/LibroCuentas/resumen-mensual', { params: { meses } });

export const obtenerEgresosReales = (params = {}) =>
  api.get('/LibroCuentas/egresos-reales', { params });

export const crearEgresoReal = (datos) =>
  api.post('/LibroCuentas/egresos-reales', datos);

export const eliminarEgresoReal = (id) =>
  api.delete(`/LibroCuentas/egresos-reales/${id}`);
