import api from './api';

export const obtenerActividad = (params = {}) =>
  api.get('/Actividad', { params });

export const obtenerResumenActividad = (params = {}) =>
  api.get('/Actividad/resumen', { params });

export const registrarActividad = (data) =>
  api.post('/Actividad', data);
