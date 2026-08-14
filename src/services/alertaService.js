import api from './api';

// Listar alertas de pago
// leidas: 'false' (default) | 'true' | 'todas'
export const obtenerAlertas = (leidas = 'false') =>
  api.get('/Alertas', { params: { leidas } });

// Cantidad de alertas no leidas (para el badge)
export const contarAlertas = () =>
  api.get('/Alertas/count');

// Alertas detalladas para el dashboard (toasts)
export const obtenerAlertasDashboard = () =>
  api.get('/Alertas/dashboard');

// Marcar una alerta como leida
export const marcarLeida = (id) =>
  api.put(`/Alertas/leer/${id}`);

// Marcar todas como leidas
export const marcarTodasLeidas = () =>
  api.put('/Alertas/leer-todas');

// Eliminar una alerta
export const eliminarAlerta = (id) =>
  api.delete(`/Alertas/${id}`);

// Simular un pago (para testing)
export const simularPago = (datos) =>
  api.post('/mercadopago/simular-pago', datos);

// Generar link de pago de MercadoPago
export const crearLinkPago = (clienteId, cuotaIds = null) =>
  api.post(`/mercadopago/crear-link/${clienteId}`, cuotaIds ? { cuotaIds } : {});
