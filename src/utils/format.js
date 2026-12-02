const moneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('es-AR');

export const money = (v) => moneda.format(Number(v) || 0);
export const num = (v) => numero.format(Number(v) || 0);

/** Fecha local de hoy como 'YYYY-MM-DD'. */
export function hoyISO(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function sumarDiasISO(iso, dias) {
  const [y, m, d] = iso.split('-').map(Number);
  return hoyISO(new Date(y, m - 1, d + dias));
}

/** Campo "sólo fecha" del backend ('2026-03-01T00:00:00.000Z' o '2026-03-01') → 'YYYY-MM-DD'. */
export const soloFecha = (v) => (v ? String(v).slice(0, 10) : '');

/** Formatea un campo "sólo fecha" sin corrimientos de zona horaria. */
export function fecha(v, opts = {}) {
  if (!v) return '—';
  const [y, m, d] = soloFecha(v).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: opts.corta ? undefined : 'numeric' });
}

/** Formatea un timestamp. */
export function fechaHora(v) {
  if (!v) return '—';
  return new Date(v).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
}

export function hora(v) {
  return new Date(v).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function edad(fechaNac) {
  if (!fechaNac) return null;
  const [y, m, d] = soloFecha(fechaNac).split('-').map(Number);
  const hoy = new Date();
  let e = hoy.getFullYear() - y;
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) e--;
  return e;
}

export const nombreCompleto = (p) => (p ? `${p.nombre} ${p.apellido || ''}`.trim() : '');
export const iniciales = (p) => ((p?.nombre?.[0] || '') + (p?.apellido?.[0] || '')).toUpperCase();

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Día de semana ISO (1 = lunes … 7 = domingo) de 'YYYY-MM-DD'. */
export function diaSemana(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dia = new Date(y, m - 1, d).getDay();
  return dia === 0 ? 7 : dia;
}

export function fechaLarga(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const txt = new Date(y, m - 1, d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

export const METODOS = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  debito: 'Débito',
  credito: 'Crédito',
  mercadopago: 'Mercado Pago',
};

export const ESTADOS_SOCIO = {
  activo: { label: 'Activo', clase: 'success', icono: 'bi-check-circle-fill' },
  por_vencer: { label: 'Por vencer', clase: 'warning', icono: 'bi-hourglass-split' },
  vencido: { label: 'Vencido', clase: 'danger', icono: 'bi-x-circle-fill' },
  sin_plan: { label: 'Sin plan', clase: 'secondary', icono: 'bi-dash-circle' },
  baja: { label: 'Baja', clase: 'dark', icono: 'bi-slash-circle' },
};

export const ESTADOS_EQUIPO = {
  operativo: { label: 'Operativo', clase: 'success', icono: 'bi-check-circle-fill' },
  mantenimiento: { label: 'En mantenimiento', clase: 'warning', icono: 'bi-wrench-adjustable' },
  fuera_servicio: { label: 'Fuera de servicio', clase: 'danger', icono: 'bi-x-octagon-fill' },
};

export const TIPOS_EQUIPO = {
  maquina: 'Máquina',
  cardio: 'Cardio',
  peso_libre: 'Peso libre',
  accesorio: 'Accesorio',
};

export const CATEGORIAS_GASTO = {
  alquiler: 'Alquiler',
  servicios: 'Servicios',
  sueldos: 'Sueldos',
  mantenimiento: 'Mantenimiento',
  equipamiento: 'Equipamiento',
  insumos: 'Insumos',
  marketing: 'Marketing',
  impuestos: 'Impuestos',
  otros: 'Otros',
};

export const NIVELES = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' };

export const GRUPOS_MUSCULARES = ['Pecho', 'Espalda', 'Hombros', 'Brazos', 'Piernas', 'Glúteos', 'Core', 'Cardio', 'Full body'];

/** Link de WhatsApp para un teléfono argentino. */
export function whatsapp(tel, texto = '') {
  if (!tel) return null;
  let n = String(tel).replace(/\D/g, '');
  if (!n.startsWith('54')) n = `549${n.replace(/^0/, '')}`;
  return `https://wa.me/${n}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}
