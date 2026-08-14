import api from './api';

// Configuración ARCA
export const obtenerConfigFacturacion = () => api.get('/Facturas/config');

// Listar facturas
export const obtenerFacturas = (page = 1, limit = 20, estado = '', tipo = '') => {
  const params = new URLSearchParams({ page, limit });
  if (estado) params.append('estado', estado);
  if (tipo) params.append('tipo', tipo);
  return api.get(`/Facturas?${params}`);
};

// Detalle de una factura
export const obtenerFactura = (id) => api.get(`/Facturas/${id}`);

// Crear factura (borrador o emitir)
export const crearFactura = (data) => api.post('/Facturas', data);

// Crear factura desde una venta existente
export const crearFacturaDesdeVenta = (ventaId, data) =>
  api.post(`/Facturas/desde-venta/${ventaId}`, data);

// Emitir un borrador a ARCA
export const emitirFactura = (id) => api.post(`/Facturas/${id}/emitir`);

// Crear Nota de Crédito desde una factura autorizada
export const crearNotaCredito = (id, data) => api.post(`/Facturas/${id}/nota-credito`, data);

// Emitir múltiples borradores a ARCA en lote
export const emitirLote = (facturaIds) => api.post('/Facturas/emitir-lote', { facturaIds });

// Eliminar borrador
export const eliminarFactura = (id) => api.delete(`/Facturas/${id}`);
