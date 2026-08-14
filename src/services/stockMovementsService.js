import api from './api';


//
// src/services/stockMovementsService.js
export const obtenerMovimientosDeStock = (page = 1, limit = 10, dias = null, tipo = null) => {
  const params = { page, limit };
  if (dias) params.dias = dias;
  if (tipo) params.tipo = tipo;
  return api.get('/Movimientos/movimientos', { params });
};


export const eliminarMovimientosStock = () => {
  return api.delete('/Movimientos/movimientos');
};