import api from './api';

export const exportarModulo = (modulo, formato = 'excel', filtros = {}) =>
  api.post('/Export', { modulo, formato, filtros }, { responseType: 'blob' });
