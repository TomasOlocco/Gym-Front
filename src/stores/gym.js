import { reactive } from 'vue';
import api from '@/api';

/** Configuración del gimnasio (nombre, datos de contacto y reglas de acceso). */
export const gym = reactive({
  nombre: 'Gimnasio',
  slogan: '',
  direccion: '',
  telefono: '',
  email: '',
  horario: '',
  diasAvisoVencimiento: 7,
  diasGracia: 3,
  exigirAptoMedico: false,
});

export function aplicarConfig(data) {
  Object.assign(gym, data);
  document.title = gym.nombre;
}

export async function cargarConfig() {
  try {
    const { data } = await api.get('/config');
    aplicarConfig(data);
  } catch {
    // sin conexión: se usan los valores por defecto
  }
}
