import api from './api';

// Crear una venta
// Body: { clienteId, cantidadCuotas, items: [{ productoId, cantidad }] }
export const crearVenta = (datos) => api.post('/Ventas', datos);

// Listar ventas de un cliente (paginado)
export const obtenerVentasPorCliente = (clienteId, page = 1, limit = 10) =>
  api.get(`/Ventas/cliente/${clienteId}`, { params: { page, limit } });

// Listar ventas asociadas a un vehículo (paginado)
export const obtenerVentasPorVehiculo = (vehiculoId, page = 1, limit = 20) =>
  api.get(`/Ventas/vehiculo/${vehiculoId}`, { params: { page, limit } });

// Detalle de una venta
export const obtenerVentaPorId = (id) => api.get(`/Ventas/${id}`);

// Eliminar una venta
export const eliminarVenta = (id) => api.delete(`/Ventas/${id}`);
