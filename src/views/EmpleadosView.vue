<template>
  <div class="empleados-view container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-people-fill me-2"></i>Empleados</h1>
        <small class="text-muted">Gestión de personal y sueldos</small>
      </div>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Nuevo Empleado
      </button>
    </div>

    <!-- Dashboard Cards -->
    <div v-if="resumen" class="row g-2 mb-3">
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <div class="stat-value" style="color: var(--primary-color)">{{ resumen.totalEmpleados }}</div>
          <div class="stat-label">Empleados activos</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <div class="stat-value text-success">${{ formatMonto(resumen.totalSueldosMensual) }}</div>
          <div class="stat-label">Sueldos / mes</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <div class="stat-value text-info">${{ formatMonto(resumen.promedioSueldo) }}</div>
          <div class="stat-label">Sueldo promedio</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <div class="stat-value text-muted">{{ empleadosInactivos }}</div>
          <div class="stat-label">Inactivos</div>
        </div>
      </div>
    </div>

    <!-- Aviso offline -->
    <div v-if="!isOnline" class="alert alert-warning py-2 px-3 mb-2 d-flex align-items-center gap-2">
      <i class="bi bi-wifi-off"></i>
      <span>Sin conexión — mostrando datos en caché. Los cambios no se guardarán hasta recuperar la red.</span>
    </div>

    <!-- Mensaje de éxito -->
    <div v-if="msgExito" class="alert alert-success py-2 px-3 mb-2 d-flex justify-content-between align-items-center">
      <span><i class="bi bi-check-circle me-2"></i>{{ msgExito }}</span>
      <button class="btn-close btn-close-sm" @click="msgExito = ''"></button>
    </div>

    <!-- Filtros -->
    <div class="d-flex gap-2 mb-3 align-items-center flex-wrap">
      <select v-model="filtroActivo" class="form-select form-select-sm" style="width: auto; min-width: 150px;" @change="cargar">
        <option value="true">Activos</option>
        <option value="false">Inactivos</option>
        <option value="">Todos</option>
      </select>
      <input v-model="busqueda" type="text" class="form-control form-control-sm" placeholder="Buscar empleado..." style="max-width: 220px;">
      <span class="badge bg-secondary ms-auto">{{ empleadosFiltrados.length }} resultado{{ empleadosFiltrados.length !== 1 ? 's' : '' }}</span>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando...</small>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="empleadosFiltrados.length === 0" class="text-center py-4">
      <i class="bi bi-people display-4 text-muted"></i>
      <p class="text-muted mt-2 mb-2">No hay empleados {{ filtroActivo === 'false' ? 'inactivos' : 'registrados' }}</p>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Agregar primer empleado
      </button>
    </div>

    <!-- Tabla -->
    <div v-else class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover mb-0 align-middle">
          <thead>
            <tr class="small text-muted">
              <th style="min-width: 180px;">Nombre</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th class="text-end">Sueldo</th>
              <th>Ingreso</th>
              <th>Estado</th>
              <th class="text-end" style="width: 90px;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in empleadosFiltrados" :key="emp.id">
              <td>
                <div class="fw-semibold">{{ emp.nombre }} {{ emp.apellido || '' }}</div>
              </td>
              <td><small class="text-muted">{{ emp.telefono || '—' }}</small></td>
              <td>
                <span class="badge" :class="emp.rol === 'admin' ? 'bg-primary' : 'bg-secondary'">
                  {{ emp.rol === 'admin' ? 'Admin' : 'Empleado' }}
                </span>
                <small v-if="emp.funcion" class="d-block text-muted">{{ emp.funcion }}</small>
              </td>
              <td class="text-end fw-semibold">${{ formatMonto(emp.sueldo) }}</td>
              <td><small class="text-muted">{{ formatFecha(emp.fechaIngreso) }}</small></td>
              <td>
                <span class="badge" :class="emp.activo ? 'bg-success' : 'bg-danger'">
                  {{ emp.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="text-end">
                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-secondary btn-sm py-0 px-1" title="Editar" @click="abrirModalEditar(emp)">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button class="btn btn-sm py-0 px-1" :class="emp.activo ? 'btn-outline-warning' : 'btn-outline-success'" :title="emp.activo ? 'Desactivar' : 'Activar'" @click="toggleActivo(emp)">
                    <i class="bi" :class="emp.activo ? 'bi-pause-circle' : 'bi-play-circle'"></i>
                  </button>
                  <button class="btn btn-outline-danger btn-sm py-0 px-1" title="Eliminar" @click="confirmarEliminar(emp)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ═══ MODAL CREAR / EDITAR ═══ -->
    <div v-if="modalEmpleado" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-person-plus me-2" style="color: var(--primary-color)"></i>
              {{ editando ? 'Editar Empleado' : 'Nuevo Empleado' }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarModal"></button>
          </div>
          <div class="modal-body">
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small mb-1">Nombre *</label>
                <input v-model="form.nombre" type="text" class="form-control form-control-sm" placeholder="Nombre" required>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Apellido</label>
                <input v-model="form.apellido" type="text" class="form-control form-control-sm" placeholder="Apellido">
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Teléfono</label>
                <input v-model="form.telefono" type="text" class="form-control form-control-sm" placeholder="Tel.">
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Rol</label>
                <select v-model="form.rol" class="form-select form-select-sm">
                  <option value="empleado">Empleado</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Email (Acceso) *</label>
                <input v-model="form.email" type="email" class="form-control form-control-sm" placeholder="Correo" required>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Contraseña {{ editando ? '(opcional)' : '*' }}</label>
                <input v-model="form.password" type="password" class="form-control form-control-sm" placeholder="••••••••" :required="!editando">
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Función</label>
                <select v-model="form.funcion" class="form-select form-select-sm">
                  <option value="">Sin especificar</option>
                  <option v-for="f in funcionesDisponibles" :key="f" :value="f">{{ f }}</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Sueldo mensual</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="form.sueldo" type="number" class="form-control form-control-sm" min="0" step="1000">
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Fecha ingreso</label>
                <input v-model="form.fechaIngreso" type="date" class="form-control form-control-sm">
              </div>
            </div>
          </div>
          <div class="modal-footer py-2">
            <button class="btn btn-sm btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-sm btn-tenant-primary" :disabled="guardando || !form.nombre" @click="guardar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editando ? 'Guardar Cambios' : 'Crear Empleado' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL CONFIRMAR ELIMINACIÓN ═══ -->
    <div v-if="modalEliminar" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold text-danger">
              <i class="bi bi-trash me-2"></i>Eliminar Empleado
            </h6>
            <button class="btn-close btn-close-sm" @click="modalEliminar = null"></button>
          </div>
          <div class="modal-body text-center">
            <p class="mb-1">¿Eliminar a <strong>{{ modalEliminar.nombre }} {{ modalEliminar.apellido || '' }}</strong>?</p>
            <small class="text-muted">Esta acción no se puede deshacer. También podés desactivar en lugar de eliminar.</small>
          </div>
          <div class="modal-footer py-2 justify-content-center">
            <button class="btn btn-sm btn-secondary" @click="modalEliminar = null">Cancelar</button>
            <button class="btn btn-sm btn-danger" :disabled="guardando" @click="eliminar(modalEliminar.id)">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              Eliminar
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
  obtenerEmpleados,
  obtenerResumenEmpleados,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado
} from '@/services/empleadoService';
import { useTenant } from '@/composables/useTenant';

const tenant = useTenant();

// Funciones disponibles por rubro
const FUNCIONES_RUBRO = {
  lubricentro: ['Mecánico', 'Lubricador', 'Cajero/a', 'Asesor/a de servicio', 'Encargado/a', 'Administrador/a'],
  kiosco: ['Cajero/a', 'Repositor/a', 'Encargado/a', 'Administrador/a'],
  ropa: ['Vendedor/a', 'Cajero/a', 'Visual merchandiser', 'Encargado/a', 'Administrador/a'],
};
const funcionesDisponibles = computed(() => FUNCIONES_RUBRO[tenant.rubro] || FUNCIONES_RUBRO.lubricentro);

const CACHE_KEY = 'empleados_cache';
const isOnline = ref(navigator.onLine);
window.addEventListener('online', () => { isOnline.value = true; cargar(); });
window.addEventListener('offline', () => { isOnline.value = false; });

const empleados = ref([]);
const resumen = ref(null);
const cargando = ref(false);
const guardando = ref(false);
const modalEmpleado = ref(false);
const modalEliminar = ref(null);

const editando = ref(null);
const filtroActivo = ref('true');
const busqueda = ref('');
const empleadosInactivos = ref(0);

const msgExito = ref('');

const formBase = () => ({
  nombre: '',
  apellido: '',
  telefono: '',
  rol: 'empleado',
  funcion: '',
  sueldo: 0,
  fechaIngreso: new Date().toISOString().slice(0, 10),
  email: '',
  password: ''
});
const form = ref(formBase());

const empleadosFiltrados = computed(() => {
  let lista = empleados.value;
  if (busqueda.value.trim()) {
    const q = busqueda.value.toLowerCase();
    lista = lista.filter(e =>
      `${e.nombre} ${e.apellido || ''} ${e.telefono || ''}`.toLowerCase().includes(q)
    );
  }
  return lista;
});

function formatMonto(v) {
  return Number(v || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}
function formatFecha(f) {
  if (!f) return '—';
  return new Date(f).toLocaleDateString('es-AR');
}

async function cargar() {
  cargando.value = true;
  try {
    const params = {};
    if (filtroActivo.value !== '') params.activos = filtroActivo.value;
    const data = await obtenerEmpleados(params);
    empleados.value = data;
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));

    const res = await obtenerResumenEmpleados();
    resumen.value = res;

    // contar inactivos
    const inact = await obtenerEmpleados({ activos: 'false' });
    empleadosInactivos.value = inact.length;
  } catch (e) {
    if (!isOnline.value) {
      // Cargar desde caché
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) empleados.value = JSON.parse(cached);
    } else {
      console.error('Error al cargar empleados:', e);
    }
  } finally {
    cargando.value = false;
  }
}

function abrirModalNuevo() {
  editando.value = null;
  form.value = formBase();
  modalEmpleado.value = true;
}

function abrirModalEditar(emp) {
  editando.value = emp.id;
  form.value = { ...emp, fechaIngreso: emp.fechaIngreso?.split('T')[0] || '', password: '' };
  modalEmpleado.value = true;
}

function cerrarModal() {
  modalEmpleado.value = false;
  editando.value = null;
}

async function guardar() {
  if (!form.value.nombre) return;
  guardando.value = true;
  try {
    const data = { ...form.value };
    if (data.sueldo) data.sueldo = Number(data.sueldo);
    if (data.fechaIngreso) data.fechaIngreso = new Date(data.fechaIngreso).toISOString();

    if (editando.value) {
      await actualizarEmpleado(editando.value, data);
    } else {
      await crearEmpleado(data);
    }
    cerrarModal();
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al guardar');
  } finally {
    guardando.value = false;
  }
}

function confirmarEliminar(emp) {
  modalEliminar.value = emp;
}

async function eliminar(id) {
  guardando.value = true;
  try {
    await eliminarEmpleado(id);
    modalEliminar.value = null;
    await cargar();
  } catch (e) {
    alert(e.response?.data?.error || 'Error al eliminar');
  } finally {
    guardando.value = false;
  }
}

async function toggleActivo(emp) {
  try {
    const nuevoEstado = !emp.activo;
    await actualizarEmpleado(emp.id, { activo: nuevoEstado });
    // Cambiar a 'Todos' para que el usuario vea el cambio
    filtroActivo.value = '';
    await cargar();
    msgExito.value = `${emp.nombre} ${emp.apellido || ''} ${nuevoEstado ? 'activado' : 'desactivado'}`;
    setTimeout(() => { msgExito.value = ''; }, 3000);
  } catch (e) {
    alert(e.response?.data?.error || 'Error al actualizar');
  }
}

onMounted(cargar);
</script>

<style scoped>
.empleados-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 0.75rem;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,.06);
  border: 1px solid #f0f0f0;
}
.stat-value {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.2;
}
.stat-label {
  font-size: 0.7rem;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-top: 2px;
}

table th {
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  border-bottom: 2px solid #f0f0f0;
  padding: 0.5rem 0.75rem;
}
table td {
  padding: 0.5rem 0.75rem;
  font-size: 0.85rem;
  border-bottom: 1px solid #f5f5f5;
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
