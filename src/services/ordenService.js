import api from './api';

export const obtenerOrden = (id) =>
  api.get(`/Ordenes/${id}`);

export const actualizarOrden = (id, datos) =>
  api.put(`/Ordenes/${id}`, datos);

export const finalizarOrden = (id, datos) =>
  api.post(`/Ordenes/${id}/finalizar`, datos);

export const crearOrden = (datos) =>
  api.post('/Ordenes', datos);
