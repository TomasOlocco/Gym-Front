import api from './api';

export default {
  /**
   * Obtiene los items de una venta original para el wizard de devolución.
   */
  previewVenta(ventaId) {
    return api.get(`/Devoluciones/preview/${ventaId}`);
  },

  /**
   * Procesa la devolución o cambio.
   * @param {Object} data - { ventaOrigenId, clienteId?, tipoResolucion, motivoNota?,
   *                          itemsDevueltos, itemsNuevos, montoDevuelto, montoCobrado }
   */
  procesar(data) {
    return api.post('/Devoluciones', data);
  },

  /**
   * Lista el historial de devoluciones.
   * @param {Object} params - { page, limit, desde, hasta, tipoResolucion }
   */
  listar(params = {}) {
    return api.get('/Devoluciones', { params });
  },

  /**
   * Detalle de una devolución.
   */
  obtener(id) {
    return api.get(`/Devoluciones/${id}`);
  },

  /**
   * Resumen estadístico de devoluciones para el balance.
   * @param {Object} params - { desde, hasta }
   */
  resumen(params = {}) {
    return api.get('/Devoluciones/stats/resumen', { params });
  },
};
