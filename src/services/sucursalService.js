import api from './api';

export const obtenerSucursales = () => api.get('/Sucursales');
export const obtenerSucursal = (id) => api.get(`/Sucursales/${id}`);
export const crearSucursal = (data) => api.post('/Sucursales', data);
export const actualizarSucursal = (id, data) => api.put(`/Sucursales/${id}`, data);
export const eliminarSucursal = (id) => api.delete(`/Sucursales/${id}`);
export const estadisticasComparativa = () => api.get('/Sucursales/estadisticas/comparativa');
