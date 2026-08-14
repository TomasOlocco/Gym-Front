import api from './api';

export const obtenerLotesProducto = (productoId) =>
  api.get(`/Lotes/producto/${productoId}`);

export const desactivarLote = (loteId) =>
  api.put(`/Lotes/${loteId}/desactivar`);
