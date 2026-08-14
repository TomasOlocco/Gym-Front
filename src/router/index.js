import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import rubroConfig from '@/config/rubroConfig'

const routes = [
    {
      path: '/login',
      name: 'login',
      component: () => import(/* webpackChunkName: "login" */ '@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/landing',
      name: 'landing',
      component: () => import(/* webpackChunkName: "landing" */ '@/views/LandingPageView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      name: 'inicio',
      component: () => import(/* webpackChunkName: "inicio" */ '@/views/InicioView.vue'),
    },
    {
        path: '/categorias',
        name: 'categorias',
        component: () => import(/* webpackChunkName: "categorias" */ '@/views/CategoriasView.vue'),
    },
    {
        path: '/productos/:categoriaId',
        name: 'ProductosPorCategoria',
        component: () => import(/* webpackChunkName: "productos" */ '@/views/ProductosView.vue'),
        props: true, 
    },
    {
        path: '/busquedas',
        name: 'busquedas',
        component: () => import(/* webpackChunkName: "busquedas" */ '@/views/BusquedasView.vue'),
    },

    {
        path: '/terminos',
        name: 'terminos',
        component: () => import(/* webpackChunkName: "terminos" */ '@/views/TerminosView.vue'),
    },
    {
        path: '/contacto',
        name: 'contacto',
        component: () => import(/* webpackChunkName: "contacto" */ '@/views/ContactoView.vue'),
    },
    {
        path: '/stock-bajo',
        name: 'bajo-Stock',
        component: () => import(/* webpackChunkName: "stock-bajo" */ '@/views/BajoStockView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/reposicion',
        name: 'reposicion',
        component: () => import(/* webpackChunkName: "reposicion" */ '@/views/ReposicionStockView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/pedidos',
        name: 'pedidos',
        component: () => import(/* webpackChunkName: "pedidos" */ '@/views/PedidosPendientesView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/vehiculos',
        name: 'vehiculos',
        component: () => import(/* webpackChunkName: "vehiculos" */ '@/views/VehiculosView.vue'),
        meta: { adminOnly: true, moduloRequerido: 'vehiculos' },
    },
    {
        path: '/clientes',
        name: 'clientes',
        component: () => import(/* webpackChunkName: "clientes" */ '@/views/ClientesView.vue'),
    },
    {
        path: '/clientes/:id',
        name: 'clienteDetalle',
        component: () => import(/* webpackChunkName: "cliente-detalle" */ '@/views/ClienteDetalleView.vue'),
    },
    {
        path: '/clientes/:id/nueva-venta',
        name: 'nuevaVenta',
        component: () => import(/* webpackChunkName: "nueva-venta" */ '@/views/NuevaVentaView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/alertas',
        name: 'alertas',
        component: () => import(/* webpackChunkName: "alertas" */ '@/views/AlertasView.vue'),
    },
    {
        path: '/estadisticas',
        name: 'estadisticas',
        component: () => import(/* webpackChunkName: "estadisticas" */ '@/views/EstadisticasView.vue'),
        meta: { adminOnly: true, planRequerido: 'full' },
    },
    {
        path: '/proveedores',
        name: 'proveedores',
        component: () => import(/* webpackChunkName: "proveedores" */ '@/views/ProveedoresView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/cuenta-corriente',
        name: 'cuentaCorriente',
        component: () => import(/* webpackChunkName: "cuenta-corriente" */ '@/views/CuentaCorrienteProveedorView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/libro-cuentas',
        name: 'libroCuentas',
        component: () => import(/* webpackChunkName: "libro-cuentas" */ '@/views/LibroCuentasView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/facturas',
        name: 'facturas',
        component: () => import(/* webpackChunkName: "facturas" */ '@/views/FacturasView.vue'),
        meta: { adminOnly: true, planRequerido: 'pro' },
    },
    {
        path: '/cheques',
        name: 'cheques',
        component: () => import(/* webpackChunkName: "cheques" */ '@/views/ChequesView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/caja',
        name: 'caja',
        component: () => import(/* webpackChunkName: "caja" */ '@/views/CajaView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/empleados',
        name: 'empleados',
        component: () => import(/* webpackChunkName: "empleados" */ '@/views/EmpleadosView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/tareas',
        name: 'tareas',
        component: () => import(/* webpackChunkName: "tareas" */ '@/views/TareasView.vue'),
    },
    {
        path: '/gastos',
        name: 'gastos',
        component: () => import(/* webpackChunkName: "gastos" */ '@/views/GastosView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/actividad',
        name: 'actividad',
        component: () => import(/* webpackChunkName: "actividad" */ '@/views/ActividadView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/listas-precios',
        name: 'listasPrecios',
        component: () => import(/* webpackChunkName: "listas-precios" */ '@/views/ListasPreciosView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/turnos',
        name: 'turnos',
        component: () => import(/* webpackChunkName: "turnos" */ '@/views/TurnosView.vue'),
        meta: { moduloRequerido: 'turnos' },
    },
    {
        path: '/ordenes/:id',
        name: 'ordenTrabajo',
        component: () => import(/* webpackChunkName: "orden-trabajo" */ '@/views/OrdenTrabajoView.vue'),
        meta: { moduloRequerido: 'turnos' },
    },
    {
        path: '/sucursales',
        name: 'sucursales',
        component: () => import(/* webpackChunkName: "sucursales" */ '@/views/SucursalesView.vue'),
    },
    {
        path: '/devoluciones',
        name: 'devoluciones',
        component: () => import(/* webpackChunkName: "devoluciones" */ '@/views/DevolucionesView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/venta',
        redirect: '/venta/nueva',
    },
    {
        path: '/venta/nueva',
        name: 'nuevaVentaLibre',
        component: () => import(/* webpackChunkName: "nueva-venta-libre" */ '@/views/NuevaVentaLibreView.vue'),
        meta: { adminOnly: true, moduloRequerido: 'turnos' },
    },
    {
        path: '/configuracion',
        name: 'configuracion',
        component: () => import(/* webpackChunkName: "configuracion" */ '@/views/ConfiguracionView.vue'),
        meta: { adminOnly: true },
    },
    {
        path: '/bot',
        name: 'bot',
        component: () => import(/* webpackChunkName: "bot" */ '@/views/BotView.vue'),
    },
]

const router = createRouter({
    history: createWebHistory(process.env.BASE_URL),
    routes
  });

// ═══ Navigation Guards ═══
router.beforeEach((to, from, next) => {
  const auth = useAuth();

  // Rutas públicas (login)
  if (to.meta.public) {
    if (auth.logueado.value) return next('/');
    return next();
  }

  // Si no está logueado → landing
  if (!auth.logueado.value) {
    return next('/landing');
  }

  // Rutas admin-only → si es empleado, redirigir a inicio
  if (to.meta.adminOnly && auth.esEmpleado.value) {
    return next('/');
  }

  // Rutas que requieren un módulo activo según el rubro
  if (to.meta.moduloRequerido) {
    let rubro = 'lubricentro';
    if (process.env.NODE_ENV !== 'production' && process.env.VUE_APP_DEV_RUBRO) {
      rubro = process.env.VUE_APP_DEV_RUBRO;
    } else {
      try {
        const saved = JSON.parse(sessionStorage.getItem('auth') || '{}');
        rubro = saved.rubro || 'lubricentro';
      } catch { /* usar default */ }
    }
    const config = rubroConfig[rubro] || rubroConfig.lubricentro;
    const activo = config.modulos[to.meta.moduloRequerido] ?? true;
    if (!activo) return next('/');
  }

  // Rutas que requieren un plan específico
  if (to.meta.planRequerido) {
    const plan = auth.plan.value || 'basico'; // default a basico si no hay info
    const reqPlan = to.meta.planRequerido;
    
    // Jerarquía de planes: basico < pro < full
    const niveles = { basico: 1, pro: 2, full: 3 };
    const nivelActual = niveles[plan] || 1;
    const nivelRequerido = niveles[reqPlan] || 1;
    
    if (nivelActual < nivelRequerido) {
      return next('/'); // TODO: Redirigir a una página de "Actualizá tu plan" o similar
    }
  }

  next();
});

export default router