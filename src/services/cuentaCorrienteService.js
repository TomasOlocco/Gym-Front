import api from './api';

// ── Resumen general por proveedor ──
export const obtenerResumenCC = () => api.get('/CuentaCorriente/resumen');

// ── Listado de compras (con filtros) ──
export const obtenerCompras = (params = {}) => {
  const q = new URLSearchParams();
  if (params.proveedorId) q.append('proveedorId', params.proveedorId);
  if (params.estado)      q.append('estado', params.estado);
  if (params.page)        q.append('page', params.page);
  if (params.limit)       q.append('limit', params.limit);
  return api.get(`/CuentaCorriente?${q}`);
};

// ── Historial completo de un proveedor ──
export const obtenerCCProveedor = (proveedorId) =>
  api.get(`/CuentaCorriente/proveedor/${proveedorId}`);

// ── Registrar nueva compra ──
export const crearCompra = (datos) => api.post('/CuentaCorriente/compra', datos);

// ── Registrar pago a una compra ──
export const registrarPago = (compraId, datos) =>
  api.post(`/CuentaCorriente/compra/${compraId}/pago`, datos);

// ── Eliminar compra (sin pagos) ──
export const eliminarCompra = (id) => api.delete(`/CuentaCorriente/compra/${id}`);

// ── Revertir un pago ──
export const revertirPago = (pagoId) => api.delete(`/CuentaCorriente/pago/${pagoId}`);
