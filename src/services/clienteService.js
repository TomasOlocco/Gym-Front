import api from './api';

// Listar clientes (paginado, con resumen de deuda)
export const obtenerClientes = (params = {}) => api.get('/Clientes', { params });

// Detalle de un cliente (con ventas y cuotas)
export const obtenerClientePorId = (id) => api.get(`/Clientes/${id}`);

// Crear un cliente
export const crearCliente = (datos) => api.post('/Clientes', datos);

// Actualizar un cliente
export const actualizarCliente = (id, datos) => api.put(`/Clientes/${id}`, datos);

// Eliminar un cliente
export const eliminarCliente = (id) => api.delete(`/Clientes/${id}`);

// Resumen de deuda para WhatsApp
export const obtenerResumenDeuda = (id) => api.get(`/Clientes/${id}/resumen-deuda`);
