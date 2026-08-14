import api from './api';

export const obtenerListasPrecios = () => api.get('/ListasPrecios');

export const obtenerListaPrecios = (id) => api.get(`/ListasPrecios/${id}`);

export const crearListaPrecios = (data) => api.post('/ListasPrecios', data);

export const actualizarListaPrecios = (id, data) => api.put(`/ListasPrecios/${id}`, data);

export const eliminarListaPrecios = (id) => api.delete(`/ListasPrecios/${id}`);

export const asignarPrecios = (listaId, precios) =>
  api.post(`/ListasPrecios/${listaId}/precios`, { precios });

export const consultarPrecio = (productoId, clienteId) =>
  api.get(`/ListasPrecios/precio/${productoId}`, { params: { clienteId } });
