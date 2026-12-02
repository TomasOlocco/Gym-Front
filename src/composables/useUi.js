import { reactive } from 'vue';

/** Estado global de toasts y diálogos de confirmación (renderizados en App.vue). */
export const ui = reactive({
  toasts: [],
  confirm: null, // { titulo, mensaje, textoOk, peligro, resolve }
});

let seq = 0;

export function toast(mensaje, tipo = 'success') {
  const id = ++seq;
  ui.toasts.push({ id, mensaje, tipo });
  setTimeout(() => {
    const i = ui.toasts.findIndex((t) => t.id === id);
    if (i >= 0) ui.toasts.splice(i, 1);
  }, tipo === 'danger' ? 6000 : 3500);
}

export const toastError = (mensaje) => toast(mensaje, 'danger');

/** Pide confirmación al usuario. Devuelve una promesa que resuelve a true/false. */
export function confirmar(mensaje, { titulo = '¿Confirmás?', textoOk = 'Confirmar', peligro = false } = {}) {
  return new Promise((resolve) => {
    ui.confirm = { titulo, mensaje, textoOk, peligro, resolve };
  });
}

export function cerrarConfirm(valor) {
  ui.confirm?.resolve(valor);
  ui.confirm = null;
}
