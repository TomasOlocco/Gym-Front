import api from './api';

export const obtenerEstadoOnboarding = (tenantId) =>
  api.get(`/Onboarding/estado/${tenantId}`);

export const completarPasoOnboarding = (data) =>
  api.post('/Onboarding/completar-paso', data);
