<template>
  <div class="actividad-view container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-clock-history me-2"></i>Registro de Actividad</h1>
        <small class="text-muted">Movimientos realizados por empleados y administrador</small>
      </div>
      <div class="d-flex gap-2 flex-wrap align-items-center">
        <select v-model="filtroRol" class="form-select form-select-sm" style="width: auto;" @change="cargar">
          <option value="">Todos los roles</option>
          <option value="empleado">Solo empleados</option>
          <option value="admin">Solo admin</option>
        </select>
        <select v-model="filtroDias" class="form-select form-select-sm" style="width: auto;" @change="cargar">
          <option :value="1">Hoy</option>
          <option :value="3">3 días</option>
          <option :value="7">7 días</option>
          <option :value="14">14 días</option>
          <option :value="30">30 días</option>
          <option :value="60">60 días (máx.)</option>
        </select>
      </div>
    </div>

    <!-- Tarjetas resumen -->
    <div v-if="resumenData" class="row g-2 mb-3">
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-activity" style="font-size: 1.4rem; color: var(--primary-color)"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ resumenData.totalRegistros }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">TOTAL ACCIONES</small>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-people text-info" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ resumenData.porUsuario.length }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">USUARIOS ACTIVOS</small>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-cart-check text-success" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ resumenData.porAccion['venta'] || 0 }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">VENTAS</small>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-arrow-down-up text-info" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ (resumenData.porAccion['stock_ajustado'] || 0) + (resumenData.porAccion['reposicion'] || 0) }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">MOV. STOCK</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Resumen por usuario -->
    <div v-if="resumenData && resumenData.porUsuario.length > 0" class="card border-0 shadow-sm mb-3">
      <div class="card-header bg-white py-2">
        <h6 class="mb-0 fw-bold"><i class="bi bi-person-lines-fill me-2"></i>Actividad por usuario</h6>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-sm table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Usuario</th>
                <th>Rol</th>
                <th class="text-center">Acciones</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in resumenData.porUsuario" :key="u.usuario">
                <td><strong>{{ u.usuario }}</strong></td>
                <td>
                  <span class="badge" :class="u.rol === 'admin' ? 'bg-primary' : 'bg-warning text-dark'">
                    {{ u.rol === 'admin' ? 'Admin' : 'Empleado' }}
                  </span>
                </td>
                <td class="text-center"><span class="badge bg-secondary">{{ u.acciones }}</span></td>
                <td>
                  <div class="d-flex gap-1 flex-wrap">
                    <small v-for="(cant, tipo) in u.porTipo" :key="tipo" class="badge bg-light text-dark">
                      {{ accionLabel(tipo) }}: {{ cant }}
                    </small>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando registros...</small>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="registros.length === 0" class="text-center py-5">
      <i class="bi bi-clipboard-data display-4 text-muted"></i>
      <p class="text-muted mt-2">No hay actividad registrada en los últimos {{ filtroDias }} días</p>
    </div>

    <!-- Timeline de actividad -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-bold"><i class="bi bi-list-ul me-2"></i>Historial detallado</h6>
        <div class="d-flex align-items-center gap-2">
          <small class="text-muted" title="Los registros se borran automáticamente después de 60 días">
            <i class="bi bi-info-circle me-1"></i>Retención: 60 días
          </small>
          <span class="badge bg-secondary">{{ totalRegistros }} registros</span>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="list-group list-group-flush">
          <div v-for="r in registros" :key="r._id" class="list-group-item py-2">
            <div class="d-flex align-items-start gap-2">
              <!-- Ícono de acción -->
              <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                :class="accionBg(r.accion)"
                style="width: 32px; height: 32px; font-size: 0.85rem;">
                <i class="bi" :class="accionIcon(r.accion)"></i>
              </div>
              <!-- Contenido -->
              <div class="flex-grow-1">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <strong style="font-size: 0.85rem;">{{ accionLabel(r.accion) }}</strong>
                    <span v-if="r.usuario" class="badge ms-1" :class="r.rol === 'admin' ? 'bg-primary' : 'bg-warning text-dark'"
                      style="font-size: 0.6rem;">{{ r.usuario }}</span>
                  </div>
                  <small class="text-muted" style="font-size: 0.7rem;">{{ formatFechaHora(r.createdAt) }}</small>
                </div>
                <small v-if="r.detalle" class="text-muted d-block">{{ r.detalle }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Paginación -->
    <nav v-if="totalPages > 1" class="mt-3 d-flex justify-content-center">
      <ul class="pagination pagination-sm">
        <li class="page-item" :class="{ disabled: page <= 1 }">
          <button class="page-link" @click="irAPagina(page - 1)">&laquo;</button>
        </li>
        <li v-for="p in paginasVisibles" :key="p" class="page-item" :class="{ active: p === page }">
          <button class="page-link" @click="irAPagina(p)">{{ p }}</button>
        </li>
        <li class="page-item" :class="{ disabled: page >= totalPages }">
          <button class="page-link" @click="irAPagina(page + 1)">&raquo;</button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { obtenerActividad, obtenerResumenActividad } from '@/services/actividadService';

const registros = ref([]);
const resumenData = ref(null);
const cargando = ref(false);
const filtroDias = ref(7);
const filtroRol = ref('');
const page = ref(1);
const totalPages = ref(1);
const totalRegistros = ref(0);

const paginasVisibles = computed(() => {
  const pages = [];
  const start = Math.max(1, page.value - 2);
  const end = Math.min(totalPages.value, page.value + 2);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

const irAPagina = (p) => {
  if (p < 1 || p > totalPages.value) return;
  page.value = p;
  cargar();
};

const accionLabels = {
  venta: 'Venta registrada',
  venta_directa: 'Venta directa',
  busqueda: 'Búsqueda',
  escaneo: 'Escaneo de código',
  tarea_completada: 'Tarea completada',
  tarea_creada: 'Tarea creada',
  cliente_consultado: 'Consulta de cliente',
  login: 'Inicio de sesión',
  logout: 'Cierre de sesión',
  producto_editado: 'Producto editado',
  stock_ajustado: 'Stock ajustado',
  reposicion: 'Reposición de stock',
  navegacion: 'Navegación',
  pago_cuota: 'Pago de cuota',
  cheque_registrado: 'Cheque registrado',
  cheque_liquidado: 'Cheque liquidado',
  caja_abierta: 'Apertura de caja',
  caja_cerrada: 'Cierre de caja',
  gasto_registrado: 'Gasto registrado',
};
const accionLabel = (a) => accionLabels[a] || a;

const accionIcons = {
  venta: 'bi-cart-check',
  venta_directa: 'bi-cart-dash',
  busqueda: 'bi-search',
  escaneo: 'bi-upc-scan',
  tarea_completada: 'bi-check2-square',
  tarea_creada: 'bi-plus-square',
  cliente_consultado: 'bi-person',
  login: 'bi-box-arrow-in-right',
  logout: 'bi-box-arrow-left',
  producto_editado: 'bi-pencil',
  stock_ajustado: 'bi-arrow-down-up',
  reposicion: 'bi-truck',
  navegacion: 'bi-cursor',
  pago_cuota: 'bi-cash-coin',
  cheque_registrado: 'bi-bank',
  cheque_liquidado: 'bi-check-circle',
  caja_abierta: 'bi-unlock',
  caja_cerrada: 'bi-lock',
  gasto_registrado: 'bi-wallet2',
};
const accionIcon = (a) => accionIcons[a] || 'bi-circle';

const accionBgs = {
  venta: 'bg-success bg-opacity-10 text-success',
  venta_directa: 'bg-success bg-opacity-10 text-success',
  busqueda: 'bg-warning bg-opacity-10 text-warning',
  escaneo: 'bg-info bg-opacity-10 text-info',
  tarea_completada: 'bg-primary bg-opacity-10 text-primary',
  tarea_creada: 'bg-primary bg-opacity-10 text-primary',
  cliente_consultado: 'bg-secondary bg-opacity-10 text-secondary',
  login: 'bg-success bg-opacity-10 text-success',
  logout: 'bg-danger bg-opacity-10 text-danger',
  producto_editado: 'bg-warning bg-opacity-10 text-warning',
  stock_ajustado: 'bg-info bg-opacity-10 text-info',
  reposicion: 'bg-primary bg-opacity-10 text-primary',
  pago_cuota: 'bg-success bg-opacity-10 text-success',
  cheque_registrado: 'bg-info bg-opacity-10 text-info',
  cheque_liquidado: 'bg-success bg-opacity-10 text-success',
  caja_abierta: 'bg-success bg-opacity-10 text-success',
  caja_cerrada: 'bg-danger bg-opacity-10 text-danger',
  gasto_registrado: 'bg-warning bg-opacity-10 text-warning',
};
const accionBg = (a) => accionBgs[a] || 'bg-light text-muted';

function formatFechaHora(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }) + ' ' +
    d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

async function cargar() {
  cargando.value = true;
  try {
    const params = { dias: filtroDias.value, page: page.value, limit: 50 };
    if (filtroRol.value) params.rol = filtroRol.value;

    const [actRes, resRes] = await Promise.all([
      obtenerActividad(params),
      obtenerResumenActividad({ dias: filtroDias.value }),
    ]);
    registros.value = actRes.data.registros;
    totalPages.value = actRes.data.pages || 1;
    totalRegistros.value = actRes.data.total || registros.value.length;
    resumenData.value = resRes.data;
  } catch (e) {
    console.error('Error al cargar actividad:', e);
  } finally {
    cargando.value = false;
  }
}

onMounted(cargar);
</script>

<style scoped>
.actividad-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}
</style>
