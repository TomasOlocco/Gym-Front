import { reactive } from 'vue';

const CLAVE = 'gym-auth';

function cargar() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {};
  }
}

const guardado = cargar();

/** Sesión del usuario (persistida en localStorage). */
export const auth = reactive({
  token: guardado.token || null,
  user: guardado.user || null,
});

export function login(token, user) {
  auth.token = token;
  auth.user = user;
  localStorage.setItem(CLAVE, JSON.stringify({ token, user }));
}

export function logout() {
  auth.token = null;
  auth.user = null;
  localStorage.removeItem(CLAVE);
}

/** ¿El usuario actual tiene alguno de estos roles? El admin siempre puede. */
export function puede(...roles) {
  const rol = auth.user?.rol;
  return rol === 'admin' || roles.includes(rol);
}

export const ROLES = {
  admin: 'Administrador',
  recepcion: 'Recepción',
  instructor: 'Instructor',
};
