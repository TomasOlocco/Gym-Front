<template>
  <div class="tareas-view container mt-3 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-check2-square me-2"></i>Tareas del Día</h1>
        <small class="text-muted">{{ fechaDisplay }} — Organizá las tareas pendientes del día</small>
      </div>
      <div class="d-flex gap-2 align-items-center">
        <!-- Navegación de fecha -->
        <div class="btn-group btn-group-sm">
          <button class="btn btn-outline-secondary" @click="cambiarFecha(-1)"><i class="bi bi-chevron-left"></i></button>
          <button class="btn btn-outline-secondary" @click="irAHoy" :disabled="esHoy">Hoy</button>
          <button class="btn btn-outline-secondary" @click="cambiarFecha(1)"><i class="bi bi-chevron-right"></i></button>
        </div>
        <button class="btn btn-tenant-primary btn-sm" @click="abrirModal">
          <i class="bi bi-plus-lg me-1"></i>Nueva Tarea
        </button>
      </div>
    </div>

    <!-- Barra de progreso -->
    <div v-if="resumen" class="card border-0 shadow-sm mb-3">
      <div class="card-body py-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="d-flex align-items-center gap-3">
            <div class="progress-circle">
              <svg viewBox="0 0 36 36">
                <path class="progress-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke="#eee" stroke-width="3" />
                <path class="progress-fill"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" :stroke="progressColor" stroke-width="3"
                  :stroke-dasharray="`${resumen.porcentaje}, 100`"
                  stroke-linecap="round" />
              </svg>
              <span class="progress-text">{{ resumen.porcentaje }}%</span>
            </div>
            <div>
              <div class="fw-bold" style="font-size: 1.1rem;">
                {{ resumen.completadas }}/{{ resumen.total }} completadas
              </div>
              <small class="text-muted">
                {{ resumen.pendientes }} pendiente{{ resumen.pendientes !== 1 ? 's' : '' }}
                <span v-if="resumen.altaPrioridadPendientes > 0" class="text-danger ms-1">
                  · {{ resumen.altaPrioridadPendientes }} urgente{{ resumen.altaPrioridadPendientes !== 1 ? 's' : '' }}
                </span>
              </small>
            </div>
          </div>
          <div class="d-flex gap-2">
            <div class="text-center">
              <div class="fw-bold" style="color: var(--primary-color)">{{ resumen.total }}</div>
              <small class="text-muted" style="font-size: 0.65rem; text-transform: uppercase;">Total</small>
            </div>
            <div class="text-center">
              <div class="fw-bold text-success">{{ resumen.completadas }}</div>
              <small class="text-muted" style="font-size: 0.65rem; text-transform: uppercase;">Hechas</small>
            </div>
            <div class="text-center">
              <div class="fw-bold text-warning">{{ resumen.pendientes }}</div>
              <small class="text-muted" style="font-size: 0.65rem; text-transform: uppercase;">Pend.</small>
            </div>
          </div>
        </div>
        <!-- Barra lineal -->
        <div class="progress" style="height: 6px;">
          <div class="progress-bar" role="progressbar"
            :style="{ width: resumen.porcentaje + '%', backgroundColor: progressColor }"
            :aria-valuenow="resumen.porcentaje" aria-valuemin="0" aria-valuemax="100"></div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando tareas...</small>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="tareas.length === 0" class="text-center py-5">
      <i class="bi bi-clipboard-check display-4 text-muted"></i>
      <p class="text-muted mt-2 mb-2">No hay tareas para {{ esHoy ? 'hoy' : 'este día' }}</p>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModal">
        <i class="bi bi-plus-lg me-1"></i>Agregar primera tarea
      </button>
    </div>

    <!-- Lista de tareas -->
    <div v-else>
      <!-- Pendientes -->
      <div v-if="tareasPendientes.length > 0" class="mb-3">
        <small class="text-muted fw-bold text-uppercase" style="letter-spacing: 0.5px; font-size: 0.7rem;">
          Pendientes ({{ tareasPendientes.length }})
        </small>
        <div class="list-group mt-1">
          <div v-for="tarea in tareasPendientes" :key="tarea.id"
            class="list-group-item list-group-item-action border-0 shadow-sm mb-1 rounded tarea-item"
            :class="{ 'border-start border-3': true, ['border-' + prioridadClass(tarea.prioridad)]: true }">
            <div class="d-flex align-items-center gap-2">
              <!-- Checkbox -->
              <button class="btn btn-sm p-0 tarea-check" @click="toggle(tarea)">
                <i class="bi bi-circle" style="font-size: 1.2rem; color: #ccc;"></i>
              </button>
              <!-- Contenido -->
              <div class="flex-grow-1">
                <div class="fw-semibold">{{ tarea.titulo }}</div>
                <small v-if="tarea.descripcion" class="text-muted">{{ tarea.descripcion }}</small>
                <div class="d-flex gap-2 mt-1">
                  <span class="badge" :class="'bg-' + prioridadClass(tarea.prioridad)" style="font-size: 0.6rem;">
                    {{ prioridadLabel(tarea.prioridad) }}
                  </span>
                  <span v-if="tarea.asignadaA" class="badge bg-light text-dark" style="font-size: 0.6rem;">
                    <i class="bi bi-person me-1"></i>{{ tarea.asignadaA }}
                  </span>
                </div>
              </div>
              <!-- Acciones -->
              <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary btn-sm py-0 px-1" @click="editarTarea(tarea)" title="Editar">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-outline-danger btn-sm py-0 px-1" @click="confirmarEliminar(tarea)" title="Eliminar">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Completadas -->
      <div v-if="tareasCompletadas.length > 0">
        <small class="text-muted fw-bold text-uppercase" style="letter-spacing: 0.5px; font-size: 0.7rem;">
          Completadas ({{ tareasCompletadas.length }})
        </small>
        <div class="list-group mt-1">
          <div v-for="tarea in tareasCompletadas" :key="tarea.id"
            class="list-group-item border-0 shadow-sm mb-1 rounded tarea-item tarea-completada">
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm p-0 tarea-check" @click="toggle(tarea)">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 1.2rem;"></i>
              </button>
              <div class="flex-grow-1">
                <div class="text-decoration-line-through text-muted">{{ tarea.titulo }}</div>
                <small v-if="tarea.completadaAt" class="text-muted" style="font-size: 0.7rem;">
                  Completada {{ formatHora(tarea.completadaAt) }}
                </small>
              </div>
              <button class="btn btn-outline-danger btn-sm py-0 px-1" @click="confirmarEliminar(tarea)" title="Eliminar">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL CREAR / EDITAR ═══ -->
    <div v-if="modal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-check2-square me-2" style="color: var(--primary-color)"></i>
              {{ editandoId ? 'Editar Tarea' : 'Nueva Tarea' }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarModal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2">
              <label class="form-label small mb-1">Título *</label>
              <input v-model="form.titulo" type="text" class="form-control form-control-sm" placeholder="¿Qué hay que hacer?" autofocus @keyup.enter="guardar">
            </div>
            <div class="mb-2">
              <label class="form-label small mb-1">Descripción</label>
              <textarea v-model="form.descripcion" class="form-control form-control-sm" rows="2" placeholder="Detalles (opcional)"></textarea>
            </div>
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small mb-1">Prioridad</label>
                <select v-model="form.prioridad" class="form-select form-select-sm">
                  <option value="alta">Alta</option>
                  <option value="normal">Normal</option>
                  <option value="baja">Baja</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Asignar a</label>
                <select v-model="form.asignadaA" class="form-select form-select-sm">
                  <option value="">— Sin asignar —</option>
                  <option value="Administrador">Administrador</option>
                  <option v-for="emp in listaEmpleados" :key="emp.id" :value="emp.nombre + (emp.apellido ? ' ' + emp.apellido : '')">
                    {{ emp.nombre }} {{ emp.apellido || '' }}
                  </option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer py-2">
            <button class="btn btn-sm btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-sm btn-tenant-primary" :disabled="guardando || !form.titulo?.trim()" @click="guardar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editandoId ? 'Guardar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL ELIMINAR ═══ -->
    <div v-if="tareaEliminar" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold text-danger"><i class="bi bi-trash me-2"></i>Eliminar</h6>
            <button class="btn-close btn-close-sm" @click="tareaEliminar = null"></button>
          </div>
          <div class="modal-body text-center">
            <p class="mb-0">¿Eliminar "<strong>{{ tareaEliminar.titulo }}</strong>"?</p>
          </div>
          <div class="modal-footer py-2 justify-content-center">
            <button class="btn btn-sm btn-secondary" @click="tareaEliminar = null">Cancelar</button>
            <button class="btn btn-sm btn-danger" :disabled="guardando" @click="eliminar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  obtenerTareas,
  obtenerResumenTareas,
  crearTarea,
  actualizarTarea,
  toggleTarea,
  eliminarTarea
} from '@/services/tareasService';
import { registrarActividad } from '@/services/actividadService';
import { obtenerEmpleados } from '@/services/empleadoService';
import { useAuth } from '@/composables/useAuth';

const auth = useAuth();

const tareas = ref([]);
const resumen = ref(null);
const cargando = ref(false);
const guardando = ref(false);
const modal = ref(false);
const editandoId = ref(null);
const tareaEliminar = ref(null);
const fechaActual = ref(new Date());
const listaEmpleados = ref([]);

const formBase = () => ({ titulo: '', descripcion: '', prioridad: 'normal', asignadaA: '' });
const form = ref(formBase());

const esHoy = computed(() => {
  const hoy = new Date();
  return fechaActual.value.toDateString() === hoy.toDateString();
});

const fechaDisplay = computed(() => {
  return fechaActual.value.toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
});

const fechaParam = computed(() => {
  return fechaActual.value.toISOString().slice(0, 10);
});

const progressColor = computed(() => {
  if (!resumen.value) return '#ccc';
  const p = resumen.value.porcentaje;
  if (p >= 100) return '#4caf50';
  if (p >= 60) return '#ff9800';
  if (p >= 30) return '#ffc107';
  return '#f44336';
});

const tareasPendientes = computed(() => tareas.value.filter(t => !t.completada));
const tareasCompletadas = computed(() => tareas.value.filter(t => t.completada));

function prioridadClass(p) {
  return p === 'alta' ? 'danger' : p === 'baja' ? 'secondary' : 'warning';
}
function prioridadLabel(p) {
  return p === 'alta' ? 'URGENTE' : p === 'baja' ? 'Baja' : 'Normal';
}

function formatHora(fecha) {
  if (!fecha) return '';
  return new Date(fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

function cambiarFecha(dias) {
  const nueva = new Date(fechaActual.value);
  nueva.setDate(nueva.getDate() + dias);
  fechaActual.value = nueva;
  cargar();
}

function irAHoy() {
  fechaActual.value = new Date();
  cargar();
}

async function cargar() {
  cargando.value = true;
  try {
    const [t, r] = await Promise.all([
      obtenerTareas({ fecha: fechaParam.value }),
      obtenerResumenTareas({ fecha: fechaParam.value }),
    ]);
    tareas.value = t;
    resumen.value = r;
  } catch (e) {
    console.error('Error al cargar tareas:', e);
  } finally {
    cargando.value = false;
  }
}

function abrirModal() {
  editandoId.value = null;
  form.value = formBase();
  modal.value = true;
}

function editarTarea(tarea) {
  editandoId.value = tarea.id;
  form.value = {
    titulo: tarea.titulo,
    descripcion: tarea.descripcion || '',
    prioridad: tarea.prioridad,
    asignadaA: tarea.asignadaA || '',
  };
  modal.value = true;
}

function cerrarModal() {
  modal.value = false;
  editandoId.value = null;
}

async function guardar() {
  if (!form.value.titulo?.trim()) return;
  guardando.value = true;
  try {
    if (editandoId.value) {
      await actualizarTarea(editandoId.value, form.value);
    } else {
      await crearTarea({ ...form.value, fecha: fechaParam.value });
    }
    cerrarModal();
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al guardar');
  } finally {
    guardando.value = false;
  }
}

async function toggle(tarea) {
  try {
    const nuevoEstado = !tarea.completada;
    await toggleTarea(tarea.id);
    if (nuevoEstado) {
      registrarActividad({
        accion: 'tarea_completada',
        detalle: `Completó tarea: "${tarea.titulo}"`,
        usuario: auth.nombreUsuario.value,
        rol: auth.rol.value,
      }).catch(e => console.error('[Actividad] Error al registrar tarea:', e));
    }
    await cargar();
  } catch (e) {
    console.error('Error al toggle:', e);
  }
}

function confirmarEliminar(tarea) {
  tareaEliminar.value = tarea;
}

async function eliminar() {
  if (!tareaEliminar.value) return;
  guardando.value = true;
  try {
    await eliminarTarea(tareaEliminar.value.id);
    tareaEliminar.value = null;
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al eliminar');
  } finally {
    guardando.value = false;
  }
}

onMounted(() => {
  cargar();
  obtenerEmpleados({ activos: true })
    .then(emps => { listaEmpleados.value = emps || []; })
    .catch(() => {});
});
</script>

<style scoped>
.tareas-view {
  max-width: 1200px;
}

/* Progress circle */
.progress-circle {
  position: relative;
  width: 52px;
  height: 52px;
  flex-shrink: 0;
}
.progress-circle svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.progress-fill {
  transition: stroke-dasharray 0.4s ease;
}
.progress-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  color: #333;
}

/* Tarea items */
.tarea-item {
  transition: background-color 0.2s;
}
.tarea-item:hover {
  background: #fafafa;
}
.tarea-completada {
  opacity: 0.7;
}
.tarea-check {
  border: none;
  background: none;
  cursor: pointer;
  transition: transform 0.15s;
}
.tarea-check:hover {
  transform: scale(1.2);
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
