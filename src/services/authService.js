import api from './api';

export const login = (email, password) =>
  api.post('/Auth/login', { email, password }).then(r => r.data);

export const devLogin = () =>
  api.post('/Auth/dev-login').then(r => r.data);

export const getMe = () =>
  api.get('/Auth/me').then(r => r.data);

export const obtenerConfigAuth = () =>
  api.get('/Auth/config').then(r => r.data);
