import api from './api';

export const obtenerTareas = (params) =>
  api.get('/Tareas', { params }).then(r => r.data);

export const obtenerResumenTareas = (params) =>
  api.get('/Tareas/resumen', { params }).then(r => r.data);

export const crearTarea = (data) =>
  api.post('/Tareas', data).then(r => r.data);

export const actualizarTarea = (id, data) =>
  api.put(`/Tareas/${id}`, data).then(r => r.data);

export const toggleTarea = (id) =>
  api.patch(`/Tareas/${id}/toggle`).then(r => r.data);

export const eliminarTarea = (id) =>
  api.delete(`/Tareas/${id}`).then(r => r.data);
