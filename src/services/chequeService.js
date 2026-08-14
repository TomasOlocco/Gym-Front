import api from './api';

export async function obtenerResumen() {
  const { data } = await api.get('/Cheques/resumen');
  return data;
}

export async function obtenerCheques(params = {}) {
  const { data } = await api.get('/Cheques', { params });
  return data;
}

export async function obtenerCheque(id) {
  const { data } = await api.get(`/Cheques/${id}`);
  return data;
}

export async function crearCheque(cheque) {
  const { data } = await api.post('/Cheques', cheque);
  return data;
}

export async function editarCheque(id, cheque) {
  const { data } = await api.put(`/Cheques/${id}`, cheque);
  return data;
}

export async function depositarCheque(id, depositadoEn) {
  const { data } = await api.put(`/Cheques/${id}/depositar`, { depositadoEn });
  return data;
}

export async function endosarCheque(id, endosadoA, motivo) {
  const { data } = await api.put(`/Cheques/${id}/endosar`, { endosadoA, motivo });
  return data;
}

export async function cobrarCheque(id) {
  const { data } = await api.put(`/Cheques/${id}/cobrar`);
  return data;
}

export async function rechazarCheque(id, motivo) {
  const { data } = await api.put(`/Cheques/${id}/rechazar`, { motivo });
  return data;
}

export async function anularCheque(id, motivo) {
  const { data } = await api.put(`/Cheques/${id}/anular`, { motivo });
  return data;
}

export async function eliminarCheque(id) {
  const { data } = await api.delete(`/Cheques/${id}`);
  return data;
}
