<template>
  <div class="gastos-view container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-wallet2 me-2"></i>Gastos Fijos Mensuales</h1>
        <small class="text-muted">Alquiler, servicios, impuestos y otros costos recurrentes</small>
      </div>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModal">
        <i class="bi bi-plus-lg me-1"></i>Nuevo Gasto
      </button>
    </div>

    <!-- Tarjetas resumen -->
    <div v-if="resumen" class="row g-2 mb-3">
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-cash-stack text-danger" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1 text-danger">${{ fmt(resumen.totalMensual) }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">COSTO TOTAL MENSUAL</small>
            <div v-if="resumen.totalSueldos" class="mt-1" style="font-size: 0.65rem; color: #999;">
              Gastos: ${{ fmt(resumen.totalMensual - resumen.totalSueldos) }} + Sueldos: ${{ fmt(resumen.totalSueldos) }}
            </div>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-calendar-day text-warning" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1 text-warning">${{ fmt(resumen.totalMensual / 30) }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">COSTO DIARIO</small>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-check-circle text-success" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ resumen.cantidadActivos }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">ACTIVOS</small>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm text-center h-100">
          <div class="card-body py-2">
            <i class="bi bi-pause-circle text-secondary" style="font-size: 1.4rem;"></i>
            <h5 class="fw-bold mb-0 mt-1">{{ resumen.cantidadInactivos }}</h5>
            <small class="text-muted" style="font-size: 0.7rem;">INACTIVOS</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Distribución por categoría -->
    <div v-if="resumen && Object.keys(resumen.porCategoria).length > 0" class="card border-0 shadow-sm mb-3">
      <div class="card-body py-2">
        <small class="fw-bold text-muted text-uppercase" style="font-size: 0.7rem;">Distribución por categoría</small>
        <div class="d-flex gap-2 flex-wrap mt-1">
          <span v-for="(monto, cat) in resumen.porCategoria" :key="cat"
            class="badge rounded-pill" :class="catBadgeClass(cat)">
            {{ catLabel(cat) }}: ${{ fmt(monto) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando gastos...</small>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="gastos.length === 0" class="text-center py-5">
      <i class="bi bi-wallet display-4 text-muted"></i>
      <p class="text-muted mt-2 mb-2">No hay gastos fijos registrados</p>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModal">
        <i class="bi bi-plus-lg me-1"></i>Agregar primer gasto
      </button>
    </div>

    <!-- Tabla de gastos -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Concepto</th>
                <th>Categoría</th>
                <th>Tipo</th>
                <th class="text-end">Monto</th>
                <th class="text-center">Estado</th>
                <th class="text-center" style="width: 130px;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="gasto in gastos" :key="gasto._id" :class="{ 'opacity-50': !gasto.activo }">
                <td>
                  <strong>{{ gasto.concepto }}</strong>
                  <small v-if="gasto.notas" class="text-muted d-block">{{ gasto.notas }}</small>
                </td>
                <td><span class="badge" :class="catBadgeClass(gasto.categoria)">{{ catLabel(gasto.categoria) }}</span></td>
                <td>
                  <span class="badge" :class="gasto.tipo === 'variable' ? 'bg-warning text-dark' : 'bg-info text-dark'">
                    {{ gasto.tipo === 'variable' ? 'Variable' : 'Fijo' }}
                  </span>
                </td>
                <td class="text-end fw-bold">${{ fmt(gasto.monto) }}</td>
                <td class="text-center">
                  <span class="badge" :class="gasto.activo ? 'bg-success' : 'bg-secondary'">
                    {{ gasto.activo ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td class="text-center">
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary py-0 px-1" @click="toggleEstado(gasto)" :title="gasto.activo ? 'Desactivar' : 'Activar'">
                      <i class="bi" :class="gasto.activo ? 'bi-pause-circle' : 'bi-play-circle'"></i>
                    </button>
                    <button class="btn btn-outline-secondary py-0 px-1" @click="editarGasto(gasto)" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger py-0 px-1" @click="confirmarEliminar(gasto)" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                    <button v-if="gasto.tipo === 'variable'" class="btn btn-outline-info py-0 px-1" @click="verHistorial(gasto)" title="Ver historial">
                      <i class="bi bi-clock-history"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ═══ SUELDOS DE EMPLEADOS ═══ -->
    <div v-if="empleadosResumen && empleadosResumen.empleados && empleadosResumen.empleados.length > 0" class="card border-0 shadow-sm mt-3">
      <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-bold">
          <i class="bi bi-people-fill me-2 text-warning"></i>Sueldos de empleados
          <span class="badge bg-warning text-dark ms-2">${{ fmt(empleadosResumen.totalSueldosMensual) }} / mes</span>
        </h6>
        <router-link to="/empleados" class="btn btn-sm btn-outline-secondary py-0 px-2">
          <i class="bi bi-pencil me-1"></i>Editar
        </router-link>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-sm table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Empleado</th>
                <th>Rol</th>
                <th class="text-end">Sueldo mensual</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="emp in empleadosResumen.empleados" :key="emp.id">
                <td><strong>{{ emp.nombre }} {{ emp.apellido || '' }}</strong></td>
                <td>
                  <span class="badge" :class="emp.rol === 'admin' ? 'bg-primary' : 'bg-secondary'">
                    {{ emp.rol === 'admin' ? 'Admin' : 'Empleado' }}
                  </span>
                </td>
                <td class="text-end fw-bold">${{ fmt(emp.sueldo) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL CREAR / EDITAR ═══ -->
    <div v-if="modal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-wallet2 me-2" style="color: var(--primary-color)"></i>
              {{ editandoId ? 'Editar Gasto' : 'Nuevo Gasto Fijo' }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarModal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label small mb-1">Concepto *</label>
              <input v-model="form.concepto" type="text" class="form-control form-control-sm"
                placeholder="Ej: Alquiler local" autofocus>
            </div>
            <div class="row g-2 mb-2">
              <div class="col-6">
                <label class="form-label small mb-1">Monto mensual *</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="form.monto" type="number" class="form-control" min="0" step="0.01">
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Categoría</label>
                <select v-model="form.categoria" class="form-select form-select-sm">
                  <option value="alquiler">Alquiler</option>
                  <option value="servicios">Servicios (Luz, Gas, etc.)</option>
                  <option value="sueldos">Sueldos</option>
                  <option value="impuestos">Impuestos</option>
                  <option value="general">General</option>
                </select>
              </div>
            </div>
            <div class="row g-2 mb-2">
              <div class="col-6">
                <label class="form-label small mb-1">Tipo</label>
                <select v-model="form.tipo" class="form-select form-select-sm">
                  <option value="fijo">Fijo (mismo monto cada mes)</option>
                  <option value="variable">Variable (fluctúa mes a mes)</option>
                </select>
              </div>
              <div class="col-6 d-flex align-items-end">
                <small class="text-muted" style="font-size: 0.7rem;">
                  <i class="bi bi-info-circle me-1"></i>
                  {{ form.tipo === 'variable' ? 'Recordá actualizar el monto cada mes' : 'Se mantiene constante' }}
                </small>
              </div>
            </div>
            <div class="mb-2">
              <label class="form-label small mb-1">Notas</label>
              <textarea v-model="form.notas" class="form-control form-control-sm" rows="2" placeholder="Observaciones (opcional)"></textarea>
            </div>
          </div>
          <div class="modal-footer py-2">
            <button class="btn btn-sm btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-sm btn-tenant-primary" :disabled="guardando || !form.concepto?.trim() || !form.monto" @click="guardar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editandoId ? 'Guardar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL ELIMINAR ═══ -->
    <div v-if="gastoEliminar" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold text-danger"><i class="bi bi-trash me-2"></i>Eliminar</h6>
            <button class="btn-close btn-close-sm" @click="gastoEliminar = null"></button>
          </div>
          <div class="modal-body text-center">
            <p class="mb-0">¿Eliminar "<strong>{{ gastoEliminar.concepto }}</strong>"?</p>
          </div>
          <div class="modal-footer py-2 justify-content-center">
            <button class="btn btn-sm btn-secondary" @click="gastoEliminar = null">Cancelar</button>
            <button class="btn btn-sm btn-danger" :disabled="guardando" @click="eliminar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ Modal: Historial de fluctuación ═══ -->
    <div v-if="modalHistorial" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)" @click.self="modalHistorial = false">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-clock-history me-2 text-info"></i>
              Historial — {{ gastoHistorial?.concepto }}
              <span class="badge bg-warning text-dark ms-1">Variable</span>
            </h6>
            <button class="btn-close btn-close-sm" @click="modalHistorial = false"></button>
          </div>
          <div class="modal-body">
            <div v-if="cargandoHistorial" class="text-center py-3">
              <div class="spinner-border spinner-border-sm text-info"></div>
            </div>
            <div v-else-if="historialItems.length === 0" class="text-muted text-center py-3">
              <i class="bi bi-inbox me-2"></i>Sin historial de cambios registrado todavía.
              <p class="small mt-1">Cada vez que edites el monto de este gasto variable, se guardará aquí.</p>
            </div>
            <div v-else>
              <p class="small text-muted mb-2">Evolución del monto a lo largo del tiempo: <strong>monto actual ${{ fmt(gastoHistorial?.monto) }}</strong></p>
              <div class="table-responsive">
                <table class="table table-sm table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Fecha</th>
                      <th class="text-end">Monto registrado</th>
                      <th class="text-end">Diferencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(h, i) in historialItems" :key="h.id">
                      <td><small class="text-muted">{{ new Date(h.fecha).toLocaleDateString('es-AR', { day:'2-digit', month:'short', year:'numeric' }) }}</small></td>
                      <td class="text-end fw-semibold">${{ fmt(h.monto) }}</td>
                      <td class="text-end">
                        <span v-if="i < historialItems.length - 1"
                          :class="h.monto > historialItems[i+1].monto ? 'text-danger' : h.monto < historialItems[i+1].monto ? 'text-success' : 'text-muted'">
                          {{ h.monto > historialItems[i+1].monto ? '▲' : h.monto < historialItems[i+1].monto ? '▼' : '—' }}
                          ${{ fmt(Math.abs(h.monto - historialItems[i+1].monto)) }}
                        </span>
                        <span v-else class="text-muted">—</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div class="modal-footer py-2">
            <button class="btn btn-sm btn-secondary" @click="modalHistorial = false">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import {
  obtenerGastos,
  crearGasto,
  actualizarGasto,
  toggleGasto,
  eliminarGasto,
  obtenerHistorialGasto,
} from '@/services/gastosService';
import { obtenerResumenEmpleados } from '@/services/empleadoService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';

const auth = useAuth();
const gastos = ref([]);
const resumen = ref(null);
const cargando = ref(false);
const guardando = ref(false);
const modal = ref(false);
const editandoId = ref(null);
const gastoEliminar = ref(null);

// Historial de gastos variables
const modalHistorial = ref(false);
const gastoHistorial = ref(null);
const historialItems = ref([]);
const cargandoHistorial = ref(false);

const formBase = () => ({ concepto: '', monto: null, categoria: 'general', tipo: 'fijo', notas: '' });
const form = ref(formBase());
const empleadosResumen = ref(null);

const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

const catLabels = {
  alquiler: 'Alquiler',
  servicios: 'Servicios',
  sueldos: 'Sueldos',
  impuestos: 'Impuestos',
  general: 'General',
};
const catLabel = (cat) => catLabels[cat] || cat;

const catBadgeClasses = {
  alquiler: 'bg-primary',
  servicios: 'bg-info text-dark',
  sueldos: 'bg-warning text-dark',
  impuestos: 'bg-danger',
  general: 'bg-secondary',
};
const catBadgeClass = (cat) => catBadgeClasses[cat] || 'bg-secondary';

async function cargar() {
  cargando.value = true;
  try {
    const [{ data }, empRes] = await Promise.all([
      obtenerGastos(),
      obtenerResumenEmpleados(),
    ]);
    gastos.value = data.gastos;
    // Sumar sueldos al total del resumen
    const totalSueldos = empRes.totalSueldosMensual || 0;
    resumen.value = {
      ...data.resumen,
      totalMensual: data.resumen.totalMensual + totalSueldos,
      totalSueldos,
    };
    empleadosResumen.value = empRes;
  } catch (e) {
    console.error('Error al cargar gastos:', e);
  } finally {
    cargando.value = false;
  }
}

function abrirModal() {
  editandoId.value = null;
  form.value = formBase();
  modal.value = true;
}

function editarGasto(gasto) {
  editandoId.value = gasto._id;
  form.value = {
    concepto: gasto.concepto,
    monto: gasto.monto,
    categoria: gasto.categoria,
    tipo: gasto.tipo || 'fijo',
    notas: gasto.notas || '',
  };
  modal.value = true;
}

function cerrarModal() {
  modal.value = false;
  editandoId.value = null;
}

async function guardar() {
  if (!form.value.concepto?.trim() || !form.value.monto) return;
  guardando.value = true;
  try {
    if (editandoId.value) {
      await actualizarGasto(editandoId.value, form.value);
      registrarActividad({
        accion: 'gasto_editado',
        detalle: `Se editó el gasto "${form.value.concepto}" ($${fmt(form.value.monto)})`,
        usuario: auth.nombreUsuario.value,
        rol: auth.rol.value
      }).catch(e => console.error('[Actividad] Error:', e));
    } else {
      await crearGasto(form.value);
      registrarActividad({
        accion: 'gasto_creado',
        detalle: `Se registró el gasto "${form.value.concepto}" por $${fmt(form.value.monto)}`,
        usuario: auth.nombreUsuario.value,
        rol: auth.rol.value
      }).catch(e => console.error('[Actividad] Error:', e));
    }
    cerrarModal();
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al guardar');
  } finally {
    guardando.value = false;
  }
}

async function toggleEstado(gasto) {
  try {
    await toggleGasto(gasto._id);
    registrarActividad({
      accion: 'gasto_toggle',
      detalle: `Se cambió el estado del gasto "${gasto.concepto}"`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    await cargar();
  } catch (e) {
    console.error('Error al toggle:', e);
  }
}

function confirmarEliminar(gasto) {
  gastoEliminar.value = gasto;
}

async function eliminar() {
  if (!gastoEliminar.value) return;
  guardando.value = true;
  try {
    await eliminarGasto(gastoEliminar.value._id);
    
    registrarActividad({
      accion: 'gasto_eliminado',
      detalle: `Se eliminó el gasto "${gastoEliminar.value.concepto}"`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));

    gastoEliminar.value = null;
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al eliminar');
  } finally {
    guardando.value = false;
  }
}

async function verHistorial(gasto) {
  gastoHistorial.value = gasto;
  historialItems.value = [];
  cargandoHistorial.value = true;
  modalHistorial.value = true;
  try {
    const { data } = await obtenerHistorialGasto(gasto._id);
    historialItems.value = data;
  } catch (e) {
    console.error('Error al cargar historial:', e);
  } finally {
    cargandoHistorial.value = false;
  }
}

onMounted(cargar);
</script>

<style scoped>
.gastos-view {
  max-width: 1100px;
}
.btn-tenant-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--primary-contrast, #fff);
}
.btn-tenant-primary:hover {
  background-color: var(--primary-dark);
  border-color: var(--primary-dark);
  color: var(--primary-contrast, #fff);
}
</style>
