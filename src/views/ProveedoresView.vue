<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-truck me-2"></i>Proveedores
        </h1>
        <p class="text-muted mb-0">Gestión de proveedores y productos asociados</p>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <router-link to="/cuenta-corriente" class="btn btn-outline-primary shadow-sm">
          <i class="bi bi-building me-1"></i>Cuenta Corriente
        </router-link>
        <button @click="mostrarFormulario = true" class="btn btn-primary shadow-sm">
          <i class="bi bi-plus-lg me-2"></i>Nuevo Proveedor
        </button>
      </div>
    </div>

    <!-- Spinner -->
    <div v-if="cargando" class="text-center py-5">
      <div class="spinner-border spinner-tenant"></div>
      <p class="text-muted mt-2">Cargando proveedores...</p>
    </div>

    <!-- Sin proveedores -->
    <div v-else-if="proveedores.length === 0" class="text-center py-5">
      <i class="bi bi-truck display-1 text-muted d-block mb-3"></i>
      <h5 class="text-muted">No hay proveedores registrados</h5>
      <p class="text-muted">Agregá tu primer proveedor para comenzar</p>
    </div>

    <!-- Lista de proveedores -->
    <div v-else class="d-flex flex-column gap-3">
      <div v-for="prov in proveedores" :key="prov._id" class="card border-0 shadow-sm">
        <div class="card-header bg-white d-flex justify-content-between align-items-center py-3 px-4">
          <div class="d-flex align-items-center gap-3">
            <div
              style="width: 42px; height: 42px; font-size: 1.1rem;"
              class="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold bg-tenant">
              {{ prov.nombre.charAt(0).toUpperCase() }}
            </div>
            <div>
              <h5 class="fw-bold mb-0">{{ prov.nombre }}</h5>
              <div class="d-flex gap-3 flex-wrap">
                <small v-if="prov.telefono" class="text-muted">
                  <i class="bi bi-telephone me-1"></i>{{ prov.telefono }}
                </small>
                <small v-if="prov.email" class="text-muted">
                  <i class="bi bi-envelope me-1"></i>{{ prov.email }}
                </small>
                <small v-if="prov.direccion" class="text-muted">
                  <i class="bi bi-geo-alt me-1"></i>{{ prov.direccion }}
                </small>
              </div>
            </div>
          </div>
          <div class="d-flex gap-2 align-items-center">
            <span class="badge bg-primary rounded-pill">{{ prov.cantidadProductos }} productos</span>
            <button @click="toggleExpanded(prov._id)" class="btn btn-sm btn-outline-secondary">
              <i class="bi" :class="expanded.has(prov._id) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
            </button>
            <button @click="editarProveedor(prov)" class="btn btn-sm btn-outline-primary">
              <i class="bi bi-pencil"></i>
            </button>
            <button @click="borrarProveedor(prov)" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

        <!-- Notas -->
        <div v-if="prov.notas && expanded.has(prov._id)" class="px-4 py-2 bg-light">
          <small class="text-muted"><i class="bi bi-sticky me-1"></i>{{ prov.notas }}</small>
        </div>

        <!-- Productos del proveedor (expandible) -->
        <div v-if="expanded.has(prov._id)" class="card-body p-0">
          <!-- Vincular producto -->
          <div class="px-4 py-3 border-bottom bg-light">
            <div class="input-group" style="max-width: 400px;">
              <input
                v-model="busquedaVinculo"
                type="search"
                class="form-control form-control-sm"
                placeholder="Buscar producto para vincular..."
                @input="buscarParaVincular"
              />
            </div>
            <div v-if="resultadosVinculo.length > 0" class="list-group mt-1" style="max-width: 400px; max-height: 200px; overflow-y: auto;">
              <button
                v-for="p in resultadosVinculo"
                :key="p._id"
                class="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-1 px-3"
                @click="vincular(prov, p)"
              >
                <small>{{ p.nombre }}</small>
                <span class="badge bg-primary">${{ p.precio }}</span>
              </button>
            </div>
          </div>

          <!-- Tabla de productos -->
          <div v-if="prov.productos.length > 0" class="table-responsive">
            <table class="table table-hover table-sm align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-4">Producto</th>
                  <th class="text-end">Precio compra</th>
                  <th class="text-end">Stock</th>
                  <th class="text-center">Última compra</th>
                  <th class="text-center" style="width: 60px;">Acción</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="pp in prov.productos" :key="pp._id">
                  <td class="ps-4">
                    <strong>{{ pp.producto?.nombre || 'Producto eliminado' }}</strong>
                  </td>
                  <td class="text-end">
                    <span v-if="pp.precioCompra" class="fw-semibold">${{ formatMonto(pp.precioCompra) }}</span>
                    <span v-else class="text-muted">—</span>
                  </td>
                  <td class="text-end">
                    <span class="badge" :class="(pp.producto?.stock || 0) <= umbralStock ? 'bg-danger' : 'bg-success'">
                      {{ pp.producto?.stock ?? '?' }}
                    </span>
                  </td>
                  <td class="text-center">
                    <small class="text-muted">{{ pp.ultimaCompra ? formatFecha(pp.ultimaCompra) : '—' }}</small>
                  </td>
                  <td class="text-center">
                    <button @click="desvincular(prov, pp)" class="btn btn-sm btn-outline-danger" title="Desvincular">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="text-center py-3 text-muted">
            <small>No hay productos vinculados</small>
          </div>

          <!-- Historial de ingresos -->
          <div class="border-top mt-2 pt-2 px-3 pb-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-semibold mb-0"><i class="bi bi-clock-history me-1 text-info"></i>Historial de ingresos</h6>
              <button @click="cargarHistorial(prov)" class="btn btn-sm btn-outline-info" :disabled="prov._cargandoHistorial">
                <span v-if="prov._cargandoHistorial" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-arrow-clockwise me-1"></i>Cargar
              </button>
            </div>
            <div v-if="prov._historial && prov._historial.length > 0" class="table-responsive">
              <table class="table table-sm table-striped mb-0">
                <thead class="table-light"><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th class="text-end">Cant.</th></tr></thead>
                <tbody>
                  <tr v-for="h in prov._historial" :key="h._id">
                    <td><small>{{ formatFecha(h.fecha) }}</small></td>
                    <td>{{ h.producto?.nombre || '—' }}</td>
                    <td><span class="badge" :class="h.tipo === 'ingreso' ? 'bg-success' : 'bg-warning text-dark'">{{ h.tipo }}</span></td>
                    <td class="text-end">{{ h.cantidad }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else-if="prov._historial && prov._historial.length === 0" class="text-muted small mb-0">Sin historial</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para crear/editar proveedor -->
    <teleport to="body">
      <div v-if="mostrarFormulario" class="modal-overlay" @click.self="cerrarFormulario">
        <div class="modal-box shadow-lg">
          <div class="modal-header-custom">
            <h5 class="mb-0 fw-bold">
              <i class="bi me-2" :class="editando ? 'bi-pencil' : 'bi-plus-circle'"></i>
              {{ editando ? 'Editar Proveedor' : 'Nuevo Proveedor' }}
            </h5>
            <button @click="cerrarFormulario" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="p-4">
            <div class="mb-3">
              <label class="form-label fw-semibold">Nombre *</label>
              <input v-model="form.nombre" type="text" class="form-control" placeholder="Nombre del proveedor" />
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Teléfono</label>
              <input v-model="form.telefono" type="text" class="form-control" placeholder="Teléfono" />
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Email</label>
              <input v-model="form.email" type="email" class="form-control" placeholder="email@ejemplo.com" />
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Dirección</label>
              <input v-model="form.direccion" type="text" class="form-control" placeholder="Dirección" />
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Notas</label>
              <textarea v-model="form.notas" class="form-control" rows="2" placeholder="Notas adicionales..."></textarea>
            </div>
            <div class="d-flex justify-content-end gap-2">
              <button @click="cerrarFormulario" class="btn btn-outline-secondary">Cancelar</button>
              <button @click="guardarProveedor" class="btn btn-success" :disabled="!form.nombre.trim() || guardando">
                <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-check2 me-1"></i>
                {{ editando ? 'Guardar' : 'Crear' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import {
  obtenerProveedores,
  crearProveedor,
  actualizarProveedor,
  eliminarProveedor,
  vincularProducto,
  desvincularProducto,
} from '@/services/proveedorService';
import { buscarGlobal } from '@/services/productoService';
import api from '@/services/api';
export default {
  name: 'ProveedoresView',

  setup() {
    const proveedores = ref([]);
    const cargando = ref(false);
    const mostrarFormulario = ref(false);
    const editando = ref(null);
    const guardando = ref(false);
    const expanded = reactive(new Set());
    const busquedaVinculo = ref('');
    const resultadosVinculo = ref([]);
    let debounceTimer = null;

    const form = reactive({
      nombre: '',
      telefono: '',
      email: '',
      direccion: '',
      notas: '',
    });

    const cargarProveedores = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerProveedores();
        proveedores.value = data;
      } catch (e) {
        console.error('Error al cargar proveedores:', e);
      } finally {
        cargando.value = false;
      }
    };

    const toggleExpanded = (id) => {
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
    };

    const resetForm = () => {
      form.nombre = '';
      form.telefono = '';
      form.email = '';
      form.direccion = '';
      form.notas = '';
      editando.value = null;
    };

    const cerrarFormulario = () => {
      mostrarFormulario.value = false;
      resetForm();
    };

    const editarProveedor = (prov) => {
      editando.value = prov._id;
      form.nombre = prov.nombre;
      form.telefono = prov.telefono || '';
      form.email = prov.email || '';
      form.direccion = prov.direccion || '';
      form.notas = prov.notas || '';
      mostrarFormulario.value = true;
    };

    const guardarProveedor = async () => {
      if (!form.nombre.trim()) return;
      guardando.value = true;
      try {
        if (editando.value) {
          await actualizarProveedor(editando.value, { ...form });
        } else {
          await crearProveedor({ ...form });
        }
        await cargarProveedores();
        cerrarFormulario();
      } catch (e) {
        console.error('Error al guardar proveedor:', e);
        alert('Error al guardar el proveedor.');
      } finally {
        guardando.value = false;
      }
    };

    const borrarProveedor = async (prov) => {
      if (!window.confirm(`¿Eliminar el proveedor "${prov.nombre}"?`)) return;
      try {
        await eliminarProveedor(prov._id);
        proveedores.value = proveedores.value.filter(p => p._id !== prov._id);
        expanded.delete(prov._id);
      } catch (e) {
        console.error('Error al eliminar proveedor:', e);
        alert('Error al eliminar el proveedor.');
      }
    };

    const buscarParaVincular = () => {
      clearTimeout(debounceTimer);
      if (busquedaVinculo.value.trim().length < 2) {
        resultadosVinculo.value = [];
        return;
      }
      debounceTimer = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaVinculo.value);
          resultadosVinculo.value = data.productos || [];
        } catch (e) {
          console.error('Error buscando productos:', e);
        }
      }, 300);
    };

    const vincular = async (prov, producto) => {
      try {
        await vincularProducto(prov._id, {
          productoId: producto._id,
          precioCompra: producto.precioCompra || null,
        });
        busquedaVinculo.value = '';
        resultadosVinculo.value = [];
        await cargarProveedores();
      } catch (e) {
        console.error('Error al vincular:', e);
      }
    };

    const desvincular = async (prov, pp) => {
      if (!window.confirm(`¿Desvincular "${pp.producto?.nombre}" de "${prov.nombre}"?`)) return;
      try {
        await desvincularProducto(prov._id, pp.producto?.id || pp.productoId);
        await cargarProveedores();
      } catch (e) {
        console.error('Error al desvincular:', e);
      }
    };

    const formatMonto = (v) => Number(v || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
    const formatFecha = (f) => f ? new Date(f).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

    const cargarHistorial = async (prov) => {
      prov._cargandoHistorial = true;
      try {
        const { data } = await api.get(`/Proveedores/${prov._id}/historial`);
        prov._historial = data;
      } catch (e) {
        console.error('Error al cargar historial:', e);
        prov._historial = [];
      }
      prov._cargandoHistorial = false;
    };

    onMounted(cargarProveedores);

    return {
      proveedores, cargando, mostrarFormulario, editando, guardando,
      expanded, form, busquedaVinculo, resultadosVinculo,
      toggleExpanded, editarProveedor, guardarProveedor,
      borrarProveedor, cerrarFormulario,
      buscarParaVincular, vincular, desvincular,
      cargarHistorial,
      formatMonto, formatFecha,
    };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-box {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 500px;
  overflow: hidden;
}

.modal-header-custom {
  background: var(--primary-color);
  color: white;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
