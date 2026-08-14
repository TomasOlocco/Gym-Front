<template>
  <div class="container mt-4">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-people-fill me-2"></i>Clientes
        </h1>
        <small class="text-muted">Listado de clientes, cuentas corrientes y deudas pendientes</small>
      </div>
      <button @click="mostrarFormulario = true" class="btn btn-lg shadow-sm btn-tenant">
        <i class="bi bi-person-plus-fill me-2"></i>Nuevo Cliente
      </button>
    </div>

    <!-- Buscador -->
    <div class="input-group mb-3 shadow-sm">
      <span class="input-group-text bg-white border-end-0">
        <i class="bi bi-search text-muted"></i>
      </span>
      <input
        v-model="filtro"
        type="search"
        class="form-control border-start-0 py-2"
        placeholder="Buscar por nombre, apellido o telefono..."
        @input="onFiltroInput"
      />
    </div>

    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando clientes...</appSpinner>

    <!-- Sin clientes -->
    <div v-else-if="clientes.length === 0 && !filtro" class="text-center py-5">
      <i class="bi bi-person-x display-1 text-muted"></i>
      <p class="fs-5 text-muted mt-3">Todavia no cargaste ningun cliente</p>
      <button @click="mostrarFormulario = true" class="btn btn-outline-primary btn-lg mt-2">
        <i class="bi bi-plus-lg me-2"></i>Cargar el primero
      </button>
    </div>

    <!-- Sin resultados de busqueda -->
    <div v-else-if="clientes.length === 0 && filtro" class="alert alert-warning shadow-sm">
      <i class="bi bi-search me-2"></i>No se encontraron clientes con "<strong>{{ filtro }}</strong>"
    </div>

    <!-- Lista de clientes -->
    <div v-else class="row g-3">
      <div v-for="cliente in clientes" :key="cliente._id" class="col-12">
        <div class="clientes-card card shadow-sm border-0 hover-card" style="border-left: 4px solid var(--primary-color) !important;">
          <div class="card-body p-3">
            <div class="d-flex align-items-start gap-3">
              <!-- Avatar clickeable -->
              <div class="avatar-circle flex-shrink-0" role="button" @click="verDetalle(cliente._id)" title="Ver detalle">
                {{ iniciales(cliente) }}
              </div>

              <!-- Datos + deuda -->
              <div class="flex-grow-1 min-w-0" role="button" @click="verDetalle(cliente._id)">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <h6 class="mb-0 fw-bold text-truncate">{{ cliente.nombre }} {{ cliente.apellido || '' }}</h6>
                  <span v-if="cliente.cuotasPendientes > 0" class="badge bg-warning text-dark" style="font-size:0.7rem;">
                    {{ cliente.cuotasPendientes }} cuota{{ cliente.cuotasPendientes > 1 ? 's' : '' }}
                  </span>
                </div>
                <div class="d-flex align-items-center gap-3 mt-1 flex-wrap">
                  <small class="text-muted" v-if="cliente.telefono">
                    <i class="bi bi-telephone me-1"></i>{{ cliente.telefono }}
                  </small>
                  <small class="text-muted" v-else><i class="bi bi-telephone-x me-1 opacity-50"></i>Sin teléfono</small>
                  <!-- Deuda inline -->
                  <span v-if="cliente.totalDeuda > 0" class="fw-semibold text-danger" style="font-size:0.85rem;">
                    <i class="bi bi-exclamation-circle me-1"></i>${{ formatearMonto(cliente.totalDeuda) }} pendiente
                  </span>
                  <span v-else class="text-success" style="font-size:0.82rem;">
                    <i class="bi bi-check-circle me-1"></i>Sin deuda
                  </span>
                </div>
              </div>

              <!-- Acciones compactas -->
              <div class="d-flex gap-1 flex-shrink-0 align-items-center">
                <a
                  v-if="cliente.telefono"
                  :href="`https://wa.me/${cliente.telefono.replace(/\D/g,'')}?text=${encodeURIComponent('Hola ' + cliente.nombre + ', te enviamos un recordatorio de tu cuenta corriente.')}`"
                  target="_blank"
                  @click.stop
                  class="btn btn-sm btn-outline-success"
                  title="Enviar recordatorio por WhatsApp"
                >
                  <i class="bi bi-whatsapp"></i>
                </a>
                <button
                  @click.stop="verDetalle(cliente._id)"
                  class="btn btn-sm btn-outline-primary"
                  title="Ver detalle"
                >
                  <i class="bi bi-eye"></i>
                </button>
                <div class="dropdown">
                  <button
                    class="btn btn-sm btn-outline-secondary dropdown-toggle dropdown-toggle-no-caret"
                    @click.stop
                    data-bs-toggle="dropdown"
                    title="Más opciones"
                  >
                    <i class="bi bi-three-dots-vertical"></i>
                  </button>
                  <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                    <li>
                      <button class="dropdown-item" @click.stop="iniciarEdicion(cliente)">
                        <i class="bi bi-pencil me-2 text-secondary"></i>Editar cliente
                      </button>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li>
                      <button class="dropdown-item text-danger" @click.stop="solicitarEliminacion(cliente)">
                        <i class="bi bi-trash me-2"></i>Eliminar
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Paginación -->
    <nav v-if="totalPages > 1" class="mt-4 d-flex justify-content-center">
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
    <p v-if="totalClientes > 0" class="text-center text-muted small mt-1">{{ totalClientes }} clientes en total</p>

    <!-- Panel: Crear / Editar cliente -->
    <div :class="['fixed-bottom bg-white border-top shadow-lg panel-slide', { show: mostrarFormulario }]">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-12 col-md-8 col-lg-6">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="mb-0 fw-bold text-tenant">
                <i :class="['bi me-2', editandoCliente ? 'bi-pencil-square' : 'bi-person-plus-fill']"></i>
                {{ editandoCliente ? 'Editar Cliente' : 'Nuevo Cliente' }}
              </h3>
              <button @click="cerrarFormulario" class="btn btn-link text-danger fs-4">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>

            <div class="row g-3">
              <div class="col-12">
                <div class="form-floating">
                  <input v-model="formulario.nombre" type="text" class="form-control form-control-lg" placeholder="Nombre" />
                  <label>Nombre <span class="text-danger">*</span></label>
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="form-floating">
                  <input v-model="formulario.apellido" type="text" class="form-control form-control-lg" placeholder="Apellido" />
                  <label>Apellido</label>
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="form-floating">
                  <input v-model="formulario.telefono" type="tel" class="form-control form-control-lg" placeholder="Telefono" />
                  <label>Telefono</label>
                </div>
              </div>
              <div class="col-12 d-flex justify-content-end gap-3 mt-3">
                <button @click="cerrarFormulario" class="btn btn-lg btn-outline-danger">Cancelar</button>
                <button
                  @click="guardarCliente"
                  class="btn btn-lg btn-tenant"
                  :disabled="!formulario.nombre.trim() || guardando"
                >
                  <span v-if="guardando" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-check2-circle me-2"></i>
                  {{ editandoCliente ? 'Guardar Cambios' : 'Crear Cliente' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal confirmacion de eliminacion -->
    <div v-if="clienteAEliminar" class="modal-overlay" @click.self="clienteAEliminar = null">
      <div class="modal-box">
        <h5 class="fw-bold text-danger mb-3">
          <i class="bi bi-exclamation-triangle me-2"></i>Eliminar cliente
        </h5>
        <p>
          Seguro que queres eliminar a
          <strong>{{ clienteAEliminar.nombre }} {{ clienteAEliminar.apellido || '' }}</strong>?
        </p>
        <p class="text-muted small">
          <i class="bi bi-info-circle me-1"></i>Esto elimina todas sus ventas, cuotas e historial.
        </p>
        <div class="d-flex justify-content-end gap-2">
          <button @click="clienteAEliminar = null" class="btn btn-secondary">Cancelar</button>
          <button @click="confirmarEliminacion" class="btn btn-danger" :disabled="eliminando">
            <span v-if="eliminando" class="spinner-border spinner-border-sm me-2"></span>
            Si, eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerClientes, crearCliente, actualizarCliente, eliminarCliente } from '@/services/clienteService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'ClientesView',
  components: { appSpinner },

  setup() {
    const auth = useAuth();
    const router = useRouter();
    const clientes = ref([]);
    const cargando = ref(false);
    const guardando = ref(false);
    const eliminando = ref(false);
    const filtro = ref('');
    const page = ref(1);
    const totalPages = ref(1);
    const totalClientes = ref(0);
    let debounceTimer = null;

    const mostrarFormulario = ref(false);
    const editandoCliente = ref(null);
    const clienteAEliminar = ref(null);

    const formulario = ref({ nombre: '', apellido: '', telefono: '' });

    const paginasVisibles = computed(() => {
      const pages = [];
      const start = Math.max(1, page.value - 2);
      const end = Math.min(totalPages.value, page.value + 2);
      for (let i = start; i <= end; i++) pages.push(i);
      return pages;
    });

    const onFiltroInput = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        page.value = 1;
        cargarClientes();
      }, 350);
    };

    const irAPagina = (p) => {
      if (p < 1 || p > totalPages.value) return;
      page.value = p;
      cargarClientes();
    };

    // Cargar clientes
    const cargarClientes = async () => {
      cargando.value = true;
      try {
        const params = { page: page.value, limit: 30 };
        if (filtro.value.trim()) params.busqueda = filtro.value.trim();
        const { data } = await obtenerClientes(params);
        clientes.value = data.clientes || data;
        totalPages.value = data.pages || 1;
        totalClientes.value = data.total || clientes.value.length;
      } catch (err) {
        console.error('Error al cargar clientes:', err);
      } finally {
        cargando.value = false;
      }
    };

    // Crear o actualizar
    const guardarCliente = async () => {
      if (!formulario.value.nombre.trim()) return;
      guardando.value = true;
      try {
        if (editandoCliente.value) {
          const { data } = await actualizarCliente(editandoCliente.value._id, formulario.value);
          const idx = clientes.value.findIndex((c) => c._id === editandoCliente.value._id);
          if (idx !== -1) clientes.value[idx] = { ...clientes.value[idx], ...data };
          
          registrarActividad({
            accion: 'cliente_editado',
            detalle: `Se editó el cliente "${formulario.value.nombre} ${formulario.value.apellido}"`,
            usuario: auth.nombreUsuario.value,
            rol: auth.rol.value
          }).catch(e => console.error('[Actividad] Error:', e));
          
        } else {
          const { data } = await crearCliente(formulario.value);
          
          registrarActividad({
            accion: 'cliente_creado',
            detalle: `Se creó el cliente "${formulario.value.nombre} ${formulario.value.apellido}"`,
            usuario: auth.nombreUsuario.value,
            rol: auth.rol.value
          }).catch(e => console.error('[Actividad] Error:', e));

          cerrarFormulario();
          router.push({ name: 'clienteDetalle', params: { id: data._id || data.id } });
          return;
        }
        cerrarFormulario();
      } catch (err) {
        console.error('Error al guardar cliente:', err);
        alert('No se pudo guardar el cliente. Revisá los datos.');
      } finally {
        guardando.value = false;
      }
    };

    // Editar
    const iniciarEdicion = (cliente) => {
      editandoCliente.value = cliente;
      formulario.value = {
        nombre: cliente.nombre,
        apellido: cliente.apellido || '',
        telefono: cliente.telefono || '',
      };
      mostrarFormulario.value = true;
    };

    // Cerrar formulario
    const cerrarFormulario = () => {
      mostrarFormulario.value = false;
      editandoCliente.value = null;
      formulario.value = { nombre: '', apellido: '', telefono: '' };
    };

    // Eliminar
    const solicitarEliminacion = (cliente) => {
      clienteAEliminar.value = cliente;
    };

    const confirmarEliminacion = async () => {
      if (!clienteAEliminar.value) return;
      eliminando.value = true;
      try {
        await eliminarCliente(clienteAEliminar.value._id);
        
        registrarActividad({
          accion: 'cliente_eliminado',
          detalle: `Se eliminó el cliente "${clienteAEliminar.value.nombre} ${clienteAEliminar.value.apellido || ''}"`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        clientes.value = clientes.value.filter((c) => c._id !== clienteAEliminar.value._id);
        clienteAEliminar.value = null;
      } catch (err) {
        console.error('Error al eliminar:', err);
        alert('No se pudo eliminar el cliente.');
      } finally {
        eliminando.value = false;
      }
    };

    // Ver detalle
    const verDetalle = (id) => {
      router.push({ name: 'clienteDetalle', params: { id } });
    };

    // Helpers
    const iniciales = (cliente) => {
      const n = cliente.nombre ? cliente.nombre[0] : '';
      const a = cliente.apellido ? cliente.apellido[0] : '';
      return (n + a).toUpperCase() || '?';
    };

    const formatearMonto = (monto) => {
      return Number(monto || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
    };

    onMounted(cargarClientes);

    return {
      clientes, cargando, guardando, eliminando, filtro,
      mostrarFormulario, editandoCliente, clienteAEliminar,
      formulario, page, totalPages, totalClientes, paginasVisibles,
      guardarCliente, iniciarEdicion, cerrarFormulario,
      solicitarEliminacion, confirmarEliminacion,
      verDetalle, iniciales, formatearMonto, onFiltroInput, irAPagina,
    };
  },
};
</script>

<style scoped>
.avatar-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1rem;
  flex-shrink: 0;
  cursor: pointer;
  transition: opacity 0.15s;
}
.avatar-circle:hover {
  opacity: 0.85;
}

.clientes-card {
  transition: box-shadow 0.15s;
}
.clientes-card:hover {
  box-shadow: 0 4px 18px rgba(0,0,0,0.10) !important;
}

.hover-card {
  transition: transform 0.15s, box-shadow 0.15s;
  cursor: pointer;
}
.hover-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.1) !important;
}

.dropdown-toggle-no-caret::after {
  display: none !important;
}

.min-w-0 {
  min-width: 0;
}

.panel-slide {
  transition: transform 0.3s ease-in-out;
  z-index: 1050;
}
.panel-slide:not(.show) {
  transform: translateY(100%);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}
.modal-box {
  background: white;
  padding: 24px;
  border-radius: 12px;
  width: 90%;
  max-width: 420px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}
</style>
