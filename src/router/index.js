import { createRouter, createWebHistory } from 'vue-router';
import { auth, puede } from '@/stores/auth';

/**
 * meta.nav: { seccion, icono } → aparece en el menú lateral.
 * meta.roles: roles con acceso (el admin siempre accede). Sin roles = cualquier usuario logueado.
 */
const routes = [
  { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { publica: true, titulo: 'Ingresar' } },

  { path: '/', component: () => import('@/views/InicioView.vue'), meta: { titulo: 'Inicio', nav: { seccion: 'Operación', icono: 'bi-speedometer2' } } },
  { path: '/recepcion', component: () => import('@/views/RecepcionView.vue'), meta: { titulo: 'Recepción', nav: { seccion: 'Operación', icono: 'bi-door-open' } } },
  { path: '/socios', component: () => import('@/views/SociosView.vue'), meta: { titulo: 'Socios', nav: { seccion: 'Operación', icono: 'bi-people' } } },
  { path: '/socios/:id', component: () => import('@/views/SocioView.vue'), meta: { titulo: 'Socio' }, props: true },
  { path: '/cobros', component: () => import('@/views/CobrosView.vue'), meta: { titulo: 'Cobros', roles: ['recepcion'], nav: { seccion: 'Operación', icono: 'bi-cash-coin' } } },
  { path: '/clases', component: () => import('@/views/ClasesView.vue'), meta: { titulo: 'Clases y horarios', nav: { seccion: 'Operación', icono: 'bi-calendar-week' } } },

  { path: '/rutinas', component: () => import('@/views/RutinasView.vue'), meta: { titulo: 'Rutinas', nav: { seccion: 'Entrenamiento', icono: 'bi-clipboard2-pulse' } } },
  { path: '/rutinas/:id', component: () => import('@/views/RutinaEditorView.vue'), meta: { titulo: 'Rutina' }, props: true },
  { path: '/ejercicios', component: () => import('@/views/EjerciciosView.vue'), meta: { titulo: 'Ejercicios', nav: { seccion: 'Entrenamiento', icono: 'bi-person-arms-up' } } },
  { path: '/equipamiento', component: () => import('@/views/EquiposView.vue'), meta: { titulo: 'Equipamiento', nav: { seccion: 'Entrenamiento', icono: 'bi-gear-wide-connected' } } },

  { path: '/planes', component: () => import('@/views/PlanesView.vue'), meta: { titulo: 'Planes', roles: ['recepcion'], nav: { seccion: 'Administración', icono: 'bi-card-checklist' } } },
  { path: '/gastos', component: () => import('@/views/GastosView.vue'), meta: { titulo: 'Gastos', roles: [], nav: { seccion: 'Administración', icono: 'bi-wallet2' } } },
  { path: '/reportes', component: () => import('@/views/ReportesView.vue'), meta: { titulo: 'Reportes', roles: [], nav: { seccion: 'Administración', icono: 'bi-graph-up-arrow' } } },
  { path: '/staff', component: () => import('@/views/StaffView.vue'), meta: { titulo: 'Staff', roles: [], nav: { seccion: 'Administración', icono: 'bi-person-badge' } } },
  { path: '/configuracion', component: () => import('@/views/ConfiguracionView.vue'), meta: { titulo: 'Configuración', roles: [], nav: { seccion: 'Administración', icono: 'bi-sliders' } } },

  { path: '/:pathMatch(.*)*', component: () => import('@/views/NotFoundView.vue'), meta: { titulo: 'No encontrado' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

export const tieneAcceso = (route) => !route.meta.roles || puede(...route.meta.roles);

router.beforeEach((to) => {
  if (to.meta.publica) return auth.token ? '/' : true;
  if (!auth.token) return { path: '/login', query: to.fullPath !== '/' ? { r: to.fullPath } : {} };
  if (!tieneAcceso(to)) return '/';
  return true;
});

export { routes };
export default router;
