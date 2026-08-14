<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-car-front-fill me-2"></i>Vehículos</h1>
        <small class="text-muted">Registro de vehículos por patente y cliente</small>
      </div>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Registrar vehículo
      </button>
    </div>

    <!-- Filtros -->
    <div class="d-flex gap-2 mb-3 flex-wrap">
      <input v-model="busqueda" type="text" class="form-control form-control-sm" placeholder="Buscar patente, marca, modelo..." style="max-width: 280px;" />
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-5">
      <div class="spinner-border" style="color: var(--primary-color)"></div>
    </div>

    <!-- Sin resultados -->
    <div v-else-if="vehiculosFiltrados.length === 0" class="text-center py-5">
      <i class="bi bi-car-front display-4 text-muted"></i>
      <p class="text-muted mt-2 mb-2">No hay vehículos registrados</p>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Registrar el primero
      </button>
    </div>

    <!-- Lista -->
    <div v-else class="row g-2">
      <div v-for="v in vehiculosFiltrados" :key="v.id" class="col-12 col-md-6 col-lg-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body p-3">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="fw-bold fs-5" style="color: var(--primary-color)">{{ v.patente }}</div>
                <div class="text-muted small">{{ [v.marca, v.modelo].filter(Boolean).join(' ') || 'Sin marca' }} {{ v.anio ? `(${v.anio})` : '' }}</div>
                <div v-if="v.cliente" class="small mt-1">
                  <i class="bi bi-person me-1"></i>{{ v.cliente.nombre }} {{ v.cliente.apellido || '' }}
                </div>
                <div v-if="v.km" class="small text-muted">
                  <i class="bi bi-speedometer2 me-1"></i>{{ v.km.toLocaleString('es-AR') }} km
                </div>
                <div v-if="v._count?.ordenes" class="small text-muted">
                  <i class="bi bi-wrench me-1"></i>{{ v._count.ordenes }} servicio{{ v._count.ordenes !== 1 ? 's' : '' }}
                </div>
              </div>
              <div class="d-flex flex-column gap-1">
                <button @click="verHistorial(v)" class="btn btn-outline-info btn-sm py-0 px-2" title="Ver Historial">
                  <i class="bi bi-clock-history"></i>
                </button>
                <button @click="abrirModalEditar(v)" class="btn btn-outline-secondary btn-sm py-0 px-2" title="Editar">
                  <i class="bi bi-pencil"></i>
                </button>
                <button @click="confirmarEliminar(v)" class="btn btn-outline-danger btn-sm py-0 px-2" title="Eliminar">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
            <div v-if="v.notas" class="mt-2 small text-muted border-top pt-2">{{ v.notas }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear / editar -->
    <div v-if="modalVehiculo" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-car-front me-2" style="color: var(--primary-color)"></i>
              {{ editando ? 'Editar vehículo' : 'Registrar vehículo' }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarModal"></button>
          </div>
          <div class="modal-body">
            <div class="row g-2">
              <div class="col-12">
                <label class="form-label small mb-1">Patente *</label>
                <input v-model="form.patente" type="text" class="form-control form-control-sm"
                  placeholder="ABC123" style="text-transform:uppercase" :disabled="!!editando" />
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Marca</label>
                <input v-model="form.marca" type="text" class="form-control form-control-sm" placeholder="Toyota" />
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Modelo</label>
                <input v-model="form.modelo" type="text" class="form-control form-control-sm" placeholder="Hilux" />
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">Año</label>
                <input v-model.number="form.anio" type="number" class="form-control form-control-sm" placeholder="2020" min="1900" :max="new Date().getFullYear() + 1" />
              </div>
              <div class="col-6">
                <label class="form-label small mb-1">KM actual</label>
                <input v-model.number="form.km" type="number" class="form-control form-control-sm" placeholder="50000" min="0" />
              </div>
              <div class="col-12" v-if="!editando">
                <label class="form-label small mb-1">Cliente (ID)</label>
                <input v-model.number="form.clienteId" type="number" class="form-control form-control-sm" placeholder="ID del cliente (opcional)" min="1" />
                <small class="text-muted">Podés buscarlo en la sección Clientes y registrar el vehículo desde ahí.</small>
              </div>
              <div class="col-12">
                <label class="form-label small mb-1">Notas</label>
                <textarea v-model="form.notas" class="form-control form-control-sm" rows="2" placeholder="Observaciones..."></textarea>
              </div>
            </div>
            <div v-if="error" class="alert alert-danger py-1 px-2 small mt-2 mb-0">{{ error }}</div>
          </div>
          <div class="modal-footer py-2">
            <button class="btn btn-sm btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-sm btn-tenant-primary" :disabled="guardando || !form.patente" @click="guardar">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editando ? 'Guardar cambios' : 'Registrar' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal confirmar eliminar -->
    <div v-if="modalEliminar" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold text-danger"><i class="bi bi-trash me-2"></i>Eliminar vehículo</h6>
            <button class="btn-close btn-close-sm" @click="modalEliminar = null"></button>
          </div>
          <div class="modal-body text-center">
            <p class="mb-1">¿Eliminar <strong>{{ modalEliminar.patente }}</strong>?</p>
            <small class="text-muted">Se eliminarán también sus órdenes de trabajo.</small>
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

    <!-- Modal Historial -->
    <div v-if="modalHistorial" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header py-2 bg-light">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-clock-history me-2 text-info"></i>
              Historial de Servicios - {{ vehiculoHistorial?.patente }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarHistorial"></button>
          </div>
          <div class="modal-body">
            <div v-if="cargandoHistorial" class="text-center py-4">
              <div class="spinner-border text-info"></div>
            </div>
            <div v-else-if="ordenesHistorial.length === 0" class="text-center py-4 text-muted">
              <i class="bi bi-tools display-6 d-block mb-2"></i>
              <p class="mb-0">Este vehículo no tiene servicios registrados.</p>
            </div>
            <div v-else class="list-group list-group-flush">
              <div v-for="orden in ordenesHistorial" :key="orden.id" class="list-group-item px-0 py-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span class="badge bg-primary me-2">Orden #{{ orden.id }}</span>
                    <strong class="text-dark">{{ new Date(orden.creadaEn).toLocaleDateString('es-AR') }}</strong>
                  </div>
                  <router-link :to="'/ordenes/' + orden.id" class="btn btn-sm btn-outline-secondary" target="_blank" title="Ver orden completa">
                    <i class="bi bi-box-arrow-up-right"></i>
                  </router-link>
                </div>
                <div class="small text-muted mb-2">
                  <span v-if="orden.km"><i class="bi bi-speedometer2 me-1"></i>{{ orden.km.toLocaleString('es-AR') }} km | </span>
                  <strong>Mano de obra:</strong> ${{ Number(orden.totalManoObra || 0).toLocaleString('es-AR') }} |
                  <strong>Total:</strong> <span class="text-success fw-bold">${{ Number(orden.total || 0).toLocaleString('es-AR') }}</span>
                </div>
                
                <!-- Items de la orden -->
                <div v-if="orden.items && orden.items.length" class="mt-2 bg-light rounded p-2 small border">
                  <div class="fw-bold mb-1 border-bottom pb-1"><i class="bi bi-box me-1"></i>Productos utilizados:</div>
                  <ul class="mb-0 ps-3">
                    <li v-for="(item, i) in orden.items" :key="i">
                      {{ item.cantidad }}x {{ item.descripcion }} <span class="text-muted">(${{ Number(item.precio || 0).toLocaleString('es-AR') }} c/u)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerVehiculos, crearVehiculo, actualizarVehiculo, eliminarVehiculo } from '@/services/vehiculoService';
import api from '@/services/api';

const router = useRouter();

const vehiculos = ref([]);
const cargando = ref(false);
const guardando = ref(false);
const busqueda = ref('');
const modalVehiculo = ref(false);
const modalEliminar = ref(null);
const editando = ref(null);
const error = ref('');

// Historial
const modalHistorial = ref(false);
const vehiculoHistorial = ref(null);
const ordenesHistorial = ref([]);
const cargandoHistorial = ref(false);

const formBase = () => ({ patente: '', marca: '', modelo: '', anio: null, km: null, clienteId: null, notas: '' });
const form = ref(formBase());

const vehiculosFiltrados = computed(() => {
  if (!busqueda.value.trim()) return vehiculos.value;
  const q = busqueda.value.toLowerCase();
  return vehiculos.value.filter(v =>
    (v.patente || '').toLowerCase().includes(q) ||
    (v.marca || '').toLowerCase().includes(q) ||
    (v.modelo || '').toLowerCase().includes(q) ||
    (v.cliente?.nombre || '').toLowerCase().includes(q)
  );
});

async function cargar() {
  cargando.value = true;
  try {
    const { data } = await obtenerVehiculos();
    vehiculos.value = data;
  } catch (e) {
    console.error('Error al cargar vehículos:', e);
  } finally {
    cargando.value = false;
  }
}

function abrirModalNuevo() {
  editando.value = null;
  form.value = formBase();
  error.value = '';
  modalVehiculo.value = true;
}

function abrirModalEditar(v) {
  editando.value = v.id;
  form.value = { patente: v.patente, marca: v.marca || '', modelo: v.modelo || '', anio: v.anio || null, km: v.km || null, clienteId: v.clienteId || null, notas: v.notas || '' };
  error.value = '';
  modalVehiculo.value = true;
}

function cerrarModal() {
  modalVehiculo.value = false;
  editando.value = null;
}

async function guardar() {
  if (!form.value.patente) return;
  guardando.value = true;
  error.value = '';
  try {
    const data = { ...form.value, patente: form.value.patente.toUpperCase().trim() };
    if (!data.clienteId) delete data.clienteId;
    if (editando.value) {
      const { data: updated } = await actualizarVehiculo(editando.value, data);
      const idx = vehiculos.value.findIndex(v => v.id === editando.value);
      if (idx !== -1) vehiculos.value[idx] = { ...vehiculos.value[idx], ...updated };
    } else {
      if (!data.clienteId) return (error.value = 'El ID de cliente es requerido para registrar el vehículo.');
      const { data: created } = await crearVehiculo(data);
      cerrarModal();
      if (created.clienteId || form.value.clienteId) {
        router.push({ name: 'clienteDetalle', params: { id: created.clienteId || form.value.clienteId } });
      } else {
        vehiculos.value.unshift(created);
      }
    }
    cerrarModal();
  } catch (e) {
    error.value = e.response?.data?.error || 'Error al guardar';
  } finally {
    guardando.value = false;
  }
}

function confirmarEliminar(v) {
  modalEliminar.value = v;
}

async function eliminar(id) {
  guardando.value = true;
  try {
    await eliminarVehiculo(id);
    vehiculos.value = vehiculos.value.filter(v => v.id !== id);
    modalEliminar.value = null;
  } catch (e) {
    alert(e.response?.data?.error || 'Error al eliminar');
  } finally {
    guardando.value = false;
  }
}

async function verHistorial(v) {
  vehiculoHistorial.value = v;
  modalHistorial.value = true;
  cargandoHistorial.value = true;
  ordenesHistorial.value = [];
  try {
    const { data } = await api.get(`/Vehiculos/${v.id}/historial`);
    ordenesHistorial.value = data.ordenes || [];
  } catch (e) {
    console.error('Error al cargar historial', e);
  } finally {
    cargandoHistorial.value = false;
  }
}

function cerrarHistorial() {
  modalHistorial.value = false;
  vehiculoHistorial.value = null;
}

onMounted(cargar);
</script>

<style scoped>
.card {
  transition: transform 0.15s, box-shadow 0.15s;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,.1) !important;
}
</style>
