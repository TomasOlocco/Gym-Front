import api from './api';

export const obtenerCajaActiva = () => api.get('/Caja/activa').then(r => r.data);

export const abrirCaja = (data) => api.post('/Caja/abrir', data).then(r => r.data);

export const cerrarCaja = (id, data) => api.post(`/Caja/${id}/cerrar`, data).then(r => r.data);

export const obtenerResumenParcial = (id) => api.get(`/Caja/${id}/resumen-parcial`).then(r => r.data);

export const obtenerHistorial = (params) => api.get('/Caja/historial', { params }).then(r => r.data);

export const obtenerCaja = (id) => api.get(`/Caja/${id}`).then(r => r.data);

export const eliminarCaja = (id) => api.delete(`/Caja/${id}`).then(r => r.data);
