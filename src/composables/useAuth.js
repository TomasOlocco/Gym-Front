import { reactive, computed } from 'vue';


const state = reactive({
  logueado: false,
  token: null,
  user: null, // { id, nombre, email, rol }
  tenantId: null,
  rubro: null,
  plan: null,
});

const umbralStock = computed(() => state.rubro === 'ropa' ? 1 : 2);

const saved = sessionStorage.getItem('auth');
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    state.logueado = parsed.logueado || false;
    state.token = parsed.token || null;
    state.user = parsed.user || null;
    state.tenantId = parsed.tenantId || null;
    state.rubro = parsed.rubro || null;
    state.plan = parsed.plan || null;
  } catch { /* ignorar */ }
}

function persistir() {
  sessionStorage.setItem('auth', JSON.stringify({
    logueado: state.logueado,
    token: state.token,
    user: state.user,
    tenantId: state.tenantId,
    rubro: state.rubro,
    plan: state.plan,
  }));
}

export function login(token, user, tenantId = null, rubro = null, plan = null) {
  state.logueado = true;
  state.token = token;
  state.user = user;
  state.tenantId = tenantId;
  state.rubro = rubro;
  state.plan = plan;
  persistir();
}

export function logout() {
  state.logueado = false;
  state.token = null;
  state.user = null;
  state.tenantId = null;
  state.rubro = null;
  state.plan = null;
  sessionStorage.removeItem('auth');
}

export function getToken() {
  return state.token;
}

export function useAuth() {
  const esAdmin = computed(() => state.user?.rol === 'admin');
  const esEmpleado = computed(() => state.user?.rol === 'empleado');

  const esPlanPro = computed(() => ['pro', 'full'].includes(state.plan));
  const esPlanFull = computed(() => state.plan === 'full');

  const rutasEmpleado = [
    '/', '/categorias', '/busquedas', '/clientes', '/alertas'
  ];
  const prefijosEmpleado = [
    '/productos/', '/clientes/'
  ];

  const puedeAcceder = (ruta) => {
    if (state.user?.rol === 'admin') return true;
    if (rutasEmpleado.includes(ruta)) return true;
    return prefijosEmpleado.some(p => ruta.startsWith(p));
  };

  const puedeVerPrecioCompra = computed(() => state.user?.rol === 'admin');
  const puedeVerGanancias = computed(() => state.user?.rol === 'admin');
  const puedeEditarPrecios = computed(() => state.user?.rol === 'admin');
  const puedeVender = computed(() => true); // Todos pueden vender ahora

  return {
    logueado: computed(() => state.logueado),
    user: computed(() => state.user),
    nombreUsuario: computed(() => state.user?.nombre || 'Usuario'),
    rol: computed(() => state.user?.rol),
    plan: computed(() => state.plan),
    esAdmin,
    esEmpleado,
    esPlanPro,
    esPlanFull,
    puedeAcceder,
    puedeVerPrecioCompra,
    puedeVerGanancias,
    puedeEditarPrecios,
    puedeVender,
    umbralStock,
  };
}
