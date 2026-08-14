import api from './api';

export const obtenerGastos = (activo) =>
  api.get('/Gastos', { params: activo !== undefined ? { activo } : {} });

export const crearGasto = (gasto) =>
  api.post('/Gastos', gasto);

export const actualizarGasto = (id, gasto) =>
  api.put(`/Gastos/${id}`, gasto);

export const toggleGasto = (id) =>
  api.patch(`/Gastos/${id}/toggle`);

export const eliminarGasto = (id) =>
  api.delete(`/Gastos/${id}`);

export const obtenerHistorialGasto = (id) =>
  api.get(`/Gastos/${id}/historial`);
