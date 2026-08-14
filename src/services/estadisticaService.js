import api from './api';

// Obtener todas las estadisticas
// params: { desde: 'YYYY-MM', hasta: 'YYYY-MM' } (opcionales)
export const obtenerEstadisticas = (params = {}) =>
  api.get('/Estadisticas', { params });

// Cotizaciones del dólar
export const obtenerDolar = () =>
  api.get('/Estadisticas/dolar');

// Inflación mensual (últimos 12 meses + interanual)
export const obtenerInflacion = () =>
  api.get('/Estadisticas/inflacion');

// Ajuste masivo de precios por porcentaje
// { porcentaje: number, campo: 'venta'|'compra'|'ambos', categoriaId?: number }
export const ajustarPrecios = (datos) =>
  api.post('/Estadisticas/ajuste-precios', datos);

// Sugerencias de negocio (reglas simples sin ML)
export const obtenerSugerencias = () =>
  api.get('/Estadisticas/sugerencias');
