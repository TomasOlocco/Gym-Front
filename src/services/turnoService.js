import api from './api';

export const obtenerTurnos = (fecha) =>
  api.get('/Turnos', { params: { fecha } });

export const obtenerTurnosSemana = (desde, hasta) =>
  api.get('/Turnos/semana', { params: { desde, hasta } });

export const obtenerTurno = (id) =>
  api.get(`/Turnos/${id}`);

export const crearTurno = (datos) =>
  api.post('/Turnos', datos);

export const cambiarEstadoTurno = (id, estado) =>
  api.put(`/Turnos/${id}/estado`, { estado });

export const crearOrdenDesdeTurno = (turnoId) =>
  api.post(`/Turnos/${turnoId}/orden`);
