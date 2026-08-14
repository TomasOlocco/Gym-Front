import api from './api';

export const generarEtiquetas = (tipo, ids, datos) =>
  api.post('/Export/etiquetas', { tipo, ids, datos }, { responseType: 'blob' });

export const generarEtiquetasCategoria = (tipo, categoriaId) =>
  api.post('/Export/etiquetas', { tipo, categoriaId }, { responseType: 'blob' });
