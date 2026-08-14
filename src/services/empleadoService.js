import api from './api';

export const obtenerEmpleados = (params) =>
  api.get('/Empleados', { params }).then(r => r.data);

export const obtenerResumenEmpleados = () =>
  api.get('/Empleados/resumen').then(r => r.data);

export const obtenerEmpleado = (id) =>
  api.get(`/Empleados/${id}`).then(r => r.data);

export const crearEmpleado = (data) =>
  api.post('/Empleados', data).then(r => r.data);

export const actualizarEmpleado = (id, data) =>
  api.put(`/Empleados/${id}`, data).then(r => r.data);

export const eliminarEmpleado = (id) =>
  api.delete(`/Empleados/${id}`).then(r => r.data);
