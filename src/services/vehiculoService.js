import api from './api';

export const obtenerVehiculos = (clienteId) =>
  api.get('/Vehiculos', { params: { clienteId } });

export const crearVehiculo = (datos) =>
  api.post('/Vehiculos', datos);

export const actualizarVehiculo = (id, datos) =>
  api.put(`/Vehiculos/${id}`, datos);

export const obtenerHistorialVehiculo = (id) =>
  api.get(`/Vehiculos/${id}/historial`);

export const eliminarVehiculo = (id) =>
  api.delete(`/Vehiculos/${id}`);
