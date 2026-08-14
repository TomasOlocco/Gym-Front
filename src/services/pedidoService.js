import api from './api';

export const obtenerPedidos = (estado = null) =>
  api.get('/Pedidos', { params: estado ? { estado } : {} });

export const obtenerPedido = (id) =>
  api.get(`/Pedidos/${id}`);

export const crearPedido = (items) =>
  api.post('/Pedidos', { items });

export const actualizarItemPedido = (pedidoId, itemId, datos) =>
  api.put(`/Pedidos/${pedidoId}/item/${itemId}`, datos);

export const finalizarPedido = (id) =>
  api.put(`/Pedidos/${id}/finalizar`);

export const eliminarPedido = (id) =>
  api.delete(`/Pedidos/${id}`);
