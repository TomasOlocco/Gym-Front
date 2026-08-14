import api from './api';

// Cuotas de un cliente (agrupadas por venta)
// estado: 'pendiente' | 'pagada' | 'todas'
export const obtenerCuotasPorCliente = (clienteId, estado = 'todas') =>
  api.get(`/Cuotas/cliente/${clienteId}`, { params: { estado } });

// Pagar cuotas especificas
export const pagarCuotas = (cuotaIds) =>
  api.put('/Cuotas/pagar', { cuotaIds });

// Pagar todas las cuotas pendientes de un cliente
export const pagarTodas = (clienteId) =>
  api.put(`/Cuotas/pagar-todo/${clienteId}`);

// Resumen general de deuda de todos los clientes
export const obtenerResumenGeneral = () =>
  api.get('/Cuotas/resumen');
