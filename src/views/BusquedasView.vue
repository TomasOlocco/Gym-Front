<template>
  <div class="container mt-4">
    <!-- Header -->
    <div class="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center mb-4 gap-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-search me-2"></i>Resultados para "<strong>{{ query }}</strong>"
        </h1>
        <small class="text-muted">Búsqueda global de productos y clientes</small>
      </div>
    </div>

    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando resultados...</appSpinner>

    <template v-else>
      <!-- Clientes encontrados -->
      <div v-if="clientes.length > 0" class="mb-4">
        <h5 class="text-muted mb-3"><i class="bi bi-people me-2"></i>Clientes ({{ clientes.length }})</h5>
        <div class="row g-3">
          <div v-for="c in clientes" :key="c._id" class="col-12 col-md-6 col-lg-4">
            <div class="card border-0 shadow-sm hover-card" @click="verCliente(c._id)" role="button">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="avatar-sm">{{ iniciales(c) }}</div>
                <div class="flex-grow-1">
                  <h6 class="fw-bold mb-0">{{ c.nombre }} {{ c.apellido || '' }}</h6>
                  <small class="text-muted" v-if="c.telefono"><i class="bi bi-telephone me-1"></i>{{ c.telefono }}</small>
                </div>
                <div v-if="c.totalDeuda > 0" class="text-end">
                  <span class="badge bg-danger">${{ formatearMonto(c.totalDeuda) }}</span>
                  <small class="text-muted d-block">deuda</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Productos encontrados -->
      <div v-if="productos.length > 0">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="text-muted mb-0"><i class="bi bi-box-seam me-2"></i>Productos ({{ productos.length }})</h5>
          <button v-if="auth.esAdmin.value" @click="toggleEditarPrecioGlobal" class="btn btn-sm btn-outline-dark">
            <i class="bi bi-pencil-square me-1"></i>Editar Precios
          </button>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle">
            <thead class="table-light">
              <tr>
                <th>Nombre</th>
                <th>Descripcion</th>
                <th v-if="auth.esAdmin.value" class="text-end">Precio</th>
                <th class="text-end">Stock</th>
                <th v-if="auth.esAdmin.value" class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="producto in productos" :key="producto._id">
                <template v-if="producto.editando">
                  <td><input v-model="producto.nombre" class="form-control form-control-sm" /></td>
                  <td><input v-model="producto.descripcion" class="form-control form-control-sm" /></td>
                  <td v-if="auth.esAdmin.value"><input v-model.number="producto.precio" type="number" class="form-control form-control-sm text-end" /></td>
                  <td><input v-model.number="producto.stock" type="number" class="form-control form-control-sm text-end" /></td>
                  <td v-if="auth.esAdmin.value" class="text-center">
                    <button @click="cancelarEdicion(producto)" class="btn btn-sm btn-outline-danger me-1">Cancelar</button>
                    <button @click="guardarEdicion(producto)" class="btn btn-sm btn-primary">Guardar</button>
                  </td>
                </template>
                <template v-else>
                  <td>
                    {{ producto.nombre }}
                    <small v-if="producto.categoria" class="text-muted d-block">{{ producto.categoria.nombre }}</small>
                  </td>
                  <td>{{ producto.descripcion || '\u2014' }}</td>
                  <td v-if="auth.esAdmin.value" class="text-end">${{ formatearMonto(producto.precio) }}</td>
                  <td class="text-end">
                    <span :class="['badge', producto.stock <= umbralStock ? 'bg-danger' : 'bg-success']">{{ producto.stock }}</span>
                  </td>
                  <td v-if="auth.esAdmin.value" class="text-center">
                    <button @click="editarProducto(producto)" class="btn btn-sm btn-outline-secondary me-1"><i class="bi bi-pencil"></i></button>
                    <button @click="solicitarEliminacion(producto)" class="btn btn-sm btn-danger"><i class="bi bi-trash"></i></button>
                  </td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sin resultados -->
      <div v-if="productos.length === 0 && clientes.length === 0" class="alert alert-info text-center mt-3">
        <i class="bi bi-search me-2"></i>No se encontraron productos ni clientes.
      </div>
    </template>

    <!-- Panel de ajuste global de precios -->
    <div v-if="mostrarEditarPrecioGlobal" class="fixed-bottom bg-white border-top shadow-lg">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-12 col-md-8 col-lg-6">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="mb-0 text-success fw-bold">
                <i class="bi bi-globe me-2"></i>Ajuste Global de Precios
              </h3>
              <button @click="cancelarEdicionPrecio" class="btn btn-link text-danger fs-4"><i class="bi bi-x-circle"></i></button>
            </div>
            <div class="row g-3">
              <div class="col-12">
                <div class="input-group input-group-lg">
                  <span class="input-group-text"><i class="bi bi-percent"></i></span>
                  <div class="form-floating">
                    <input v-model.number="porcentajeCambio" type="number" class="form-control" placeholder="Porcentaje" step="0.1" />
                    <label>Porcentaje de ajuste (ej: 10 o -5)</label>
                  </div>
                </div>
              </div>
              <div class="col-12 d-flex justify-content-end gap-3 mt-4">
                <button @click="cancelarEdicionPrecio" class="btn btn-outline-danger btn-lg px-5"><i class="bi bi-x-circle me-2"></i>Cancelar</button>
                <button @click="aplicarCambioGlobal" class="btn btn-success btn-lg px-5"><i class="bi bi-check2-all me-2"></i>Aplicar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal eliminacion -->
    <div v-if="mostrarConfirmacion" class="modal-overlay">
      <div class="modal-box">
        <p>Eliminar <strong>{{ productoAEliminar ? productoAEliminar.nombre : '' }}</strong>?</p>
        <div class="d-flex justify-content-end gap-2 mt-3">
          <button @click="cancelarEliminacion" class="btn btn-secondary">Cancelar</button>
          <button @click="confirmarEliminacion" class="btn btn-danger">Si, eliminar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { buscarGlobal, actualizarProducto, eliminarProducto } from '@/services/productoService';
import { useAuth } from '@/composables/useAuth';
import { registrarActividad } from '@/services/actividadService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'BusquedaView',
  components: { appSpinner },

  setup() {
    const router = useRouter();
    const route = useRoute();
    const auth = useAuth();
    const query = ref(route.query.q || '');
    const productos = ref([]);
    const clientes = ref([]);
    const porcentajeCambio = ref(0);
    const mostrarEditarPrecioGlobal = ref(false);
    const mostrarConfirmacion = ref(false);
    const productoAEliminar = ref(null);
    const cargando = ref(false);

    const cargarResultados = async () => {
      cargando.value = true;
      try {
        const { data } = await buscarGlobal(query.value);
        productos.value = data.productos || [];
        clientes.value = data.clientes || [];
        registrarActividad({
          accion: 'busqueda',
          detalle: `Buscó "${query.value}" → ${productos.value.length} productos, ${clientes.value.length} clientes`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value,
        }).catch(e => console.error('[Actividad] Error al registrar búsqueda:', e));
      } catch (err) {
        console.error('Error en la busqueda:', err);
      } finally {
        cargando.value = false;
      }
    };

    const verCliente = (id) => {
      router.push({ name: 'clienteDetalle', params: { id } });
    };

    const iniciales = (c) => {
      const n = c.nombre?.[0] || '';
      const a = c.apellido?.[0] || '';
      return (n + a).toUpperCase() || '?';
    };

    const formatearMonto = (m) =>
      Number(m || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const editarProducto = (producto) => {
      producto.copiaOriginal = { ...producto };
      producto.editando = true;
    };

    const cancelarEdicion = (producto) => {
      Object.assign(producto, producto.copiaOriginal);
      producto.editando = false;
    };

    const guardarEdicion = async (producto) => {
      try {
        const resp = await actualizarProducto(producto._id, {
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          precio: producto.precio,
          stock: producto.stock,
          categoriaId: producto.categoriaId,
        });
        Object.assign(producto, resp.data);
        producto.editando = false;
      } catch (err) {
        console.error('Error al actualizar:', err);
      }
    };

    const solicitarEliminacion = (p) => {
      productoAEliminar.value = p;
      mostrarConfirmacion.value = true;
    };
    const confirmarEliminacion = async () => {
      if (!productoAEliminar.value) return;
      try {
        await eliminarProducto(productoAEliminar.value._id);
        productos.value = productos.value.filter((p) => p._id !== productoAEliminar.value._id);
      } catch (err) {
        console.error('Error al eliminar:', err);
      } finally {
        productoAEliminar.value = null;
        mostrarConfirmacion.value = false;
      }
    };
    const cancelarEliminacion = () => {
      productoAEliminar.value = null;
      mostrarConfirmacion.value = false;
    };

    const aplicarCambioGlobal = async () => {
      const cambio = porcentajeCambio.value;
      if (cambio === 0) return;
      for (const p of productos.value) {
        p.precio = Number((p.precio * (1 + cambio / 100)).toFixed(2));
        try { await actualizarProducto(p._id, { precio: p.precio }); }
        catch (err) { console.error(err); }
      }
    };
    const cancelarEdicionPrecio = () => {
      mostrarEditarPrecioGlobal.value = false;
      porcentajeCambio.value = 0;
    };
    const toggleEditarPrecioGlobal = () => {
      mostrarEditarPrecioGlobal.value = !mostrarEditarPrecioGlobal.value;
    };

    onMounted(cargarResultados);
    watch(() => route.query.q, (nuevoQ) => {
      query.value = nuevoQ || '';
      if (query.value) cargarResultados();
      else { productos.value = []; clientes.value = []; }
    });

    return {
      auth,
      query, productos, clientes, porcentajeCambio, cargando,
      mostrarEditarPrecioGlobal, mostrarConfirmacion, productoAEliminar,
      verCliente, iniciales, formatearMonto,
      editarProducto, cancelarEdicion, guardarEdicion,
      aplicarCambioGlobal, toggleEditarPrecioGlobal, cancelarEdicionPrecio,
      solicitarEliminacion, confirmarEliminacion, cancelarEliminacion,
    };
  },
};
</script>

<style scoped>
.avatar-sm {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.9rem;
  flex-shrink: 0;
}
.hover-card { transition: transform 0.15s; cursor: pointer; }
.hover-card:hover { transform: translateY(-2px); }
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex; align-items: center; justify-content: center;
  z-index: 99999;
}
.modal-box {
  background: #fff; padding: 20px; border-radius: 8px;
  width: 90%; max-width: 400px; box-shadow: 0 2px 10px rgba(0,0,0,0.3);
}
</style>
