<template>
  <div class="container mt-4">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="text-primary fw-bold mb-0">
          <i class="bi bi-tags me-2"></i>{{ label('categorias') }}
        </h1>
        <small class="text-muted">Organizá tus {{ label('productos').toLowerCase() }} en {{ label('categorias').toLowerCase() }} para encontrarlos más fácil</small>
      </div>
      <button @click="toggleNuevaCategoria" class="btn btn-lg btn-primary shadow-sm">
        <i class="bi bi-plus-lg me-2"></i>Nueva Categoria
      </button>
    </div>

    <!-- Panel para nueva categoria (slide-up) -->
    <div :class="['fixed-bottom bg-white border-top shadow-lg', { show: mostrarNuevaCategoria }]">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-12 col-md-8 col-lg-6">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="mb-0 text-success fw-bold">
                <i class="bi bi-folder-plus me-2"></i>Nueva Categoria
              </h3>
              <button @click="toggleNuevaCategoria" class="btn btn-link text-danger fs-4">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>

            <div class="form-floating mb-4">
              <input
                v-model="nuevaCategoria"
                type="text"
                class="form-control form-control-lg"
                placeholder="Nombre"
              />
              <label>Nombre de la categoria</label>
            </div>

            <div class="d-flex justify-content-end gap-3">
              <button @click="toggleNuevaCategoria" class="btn btn-lg btn-outline-danger">
                Cancelar
              </button>
              <button
                @click="agregarCategoria"
                class="btn btn-lg btn-success"
                :disabled="nuevaCategoria.trim() === ''"
              >
                <i class="bi bi-check2-circle me-2"></i>Crear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contenido principal: Grid de categorias (visible siempre que no haya búsqueda activa) -->
    <appSpinner v-if="cargando">Cargando categorias...</appSpinner>

    <template v-else-if="!busquedaProducto.trim()">
      <!-- Mensaje cuando no hay categorias -->
      <div v-if="categorias.length === 0" class="alert alert-info shadow-sm mt-4">
        <div class="d-flex align-items-center gap-3">
          <i class="bi bi-info-circle fs-3"></i>
          <p class="mb-0 fs-5">No existen categorias creadas</p>
        </div>
      </div>

      <!-- Grid de categorias -->
      <div v-else class="row g-4">
        <div v-for="categoria in categorias" :key="categoria._id" class="col-12 col-md-6 col-lg-4">
          <div class="card h-100 shadow-sm hover-card">
            <div class="card-body d-flex align-items-center justify-content-between" @click="irAProductos(categoria._id)">
              <h3 class="card-title mb-0 text-dark">
                <i class="bi bi-folder me-2"></i>{{ categoria.nombre }}
              </h3>
              <div class="btn-group btn-group-sm" role="group" @click.stop>
                <button @click="iniciarEdicionCategoria(categoria)" class="btn btn-outline-secondary" title="Editar nombre">
                  <i class="bi bi-pencil"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Modal: Editar Categoría -->
    <div v-if="categoriaEditando" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-pencil me-2 text-primary"></i>Editar categoría
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarEdicionCategoria"></button>
          </div>
          <div class="modal-body">
            <div class="form-floating mb-3">
              <input v-model="nombreEditado" type="text" class="form-control" @keyup.enter="guardarEdicionCategoria" placeholder="Nombre" />
              <label>Nombre de la categoría</label>
            </div>
            <div class="d-flex justify-content-between align-items-center border-top pt-3">
              <button class="btn btn-outline-danger btn-sm" @click="confirmarEliminarCategoria(categoriaEditandoObj)" title="Eliminar categoría">
                <i class="bi bi-trash me-1"></i>Eliminar
              </button>
              <div class="d-flex gap-2">
                <button class="btn btn-secondary btn-sm" @click="cerrarEdicionCategoria">Cancelar</button>
                <button class="btn btn-primary btn-sm" @click="guardarEdicionCategoria" :disabled="!nombreEditado.trim()">
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="categoriaAEliminar" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold text-danger"><i class="bi bi-trash me-2"></i>Eliminar categoría</h6>
            <button class="btn-close btn-close-sm" @click="categoriaAEliminar = null"></button>
          </div>
          <div class="modal-body text-center">
            <p class="mb-1">¿Eliminar <strong>{{ categoriaAEliminar.nombre }}</strong> y todos sus productos?</p>
            <small class="text-muted">Esta acción no se puede deshacer.</small>
          </div>
          <div class="modal-footer py-2 justify-content-center">
            <button class="btn btn-sm btn-secondary" @click="categoriaAEliminar = null">Cancelar</button>
            <button class="btn btn-sm btn-danger" :disabled="eliminando" @click="ejecutarEliminarCategoria">
              <span v-if="eliminando" class="spinner-border spinner-border-sm me-1"></span>
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerCategorias, crearCategoria, editarCategoria, eliminarCategoria } from '@/services/categoriaService';
import { buscarGlobal } from '@/services/productoService';
import { useTenantConfig } from '@/composables/useTenantConfig';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'CategoriasView',
  components: { appSpinner },

  setup() {
    const categorias = ref([]);
    const nuevaCategoria = ref('');
    const mostrarNuevaCategoria = ref(false);
    const cargando = ref(false);
    const router = useRouter();
    const { label } = useTenantConfig();

    // Buscador de productos
    const busquedaProducto = ref('');
    const productosEncontrados = ref([]);
    const buscandoProductos = ref(false);
    const yaBusco = ref(false);

    // Edición de categorías
    const categoriaEditando = ref(null);
    const categoriaEditandoObj = ref(null);
    const nombreEditado = ref('');
    const categoriaAEliminar = ref(null);
    const eliminando = ref(false);

    const iniciarEdicionCategoria = (cat) => {
      categoriaEditando.value = cat._id;
      categoriaEditandoObj.value = cat;
      nombreEditado.value = cat.nombre;
    };

    const cerrarEdicionCategoria = () => {
      categoriaEditando.value = null;
      categoriaEditandoObj.value = null;
      nombreEditado.value = '';
    };

    const guardarEdicionCategoria = async () => {
      if (!nombreEditado.value.trim() || !categoriaEditandoObj.value) return;
      try {
        const cat = categoriaEditandoObj.value;
        const { data } = await editarCategoria(cat._id, { nombre: nombreEditado.value.trim() });
        cat.nombre = data.nombre;
        cerrarEdicionCategoria();
      } catch (e) {
        console.error('Error al editar categoría:', e);
        alert('No se pudo editar la categoría.');
      }
    };

    const confirmarEliminarCategoria = (cat) => {
      categoriaAEliminar.value = cat;
      cerrarEdicionCategoria();
    };

    const ejecutarEliminarCategoria = async () => {
      if (!categoriaAEliminar.value) return;
      eliminando.value = true;
      try {
        await eliminarCategoria(categoriaAEliminar.value._id);
        categorias.value = categorias.value.filter(c => c._id !== categoriaAEliminar.value._id);
        categoriaAEliminar.value = null;
      } catch (e) {
        console.error('Error al eliminar categoría:', e);
        alert('No se pudo eliminar la categoría.');
      } finally {
        eliminando.value = false;
      }
    };

    let debounceTimer = null;

    const onBuscarProducto = () => {
      clearTimeout(debounceTimer);
      yaBusco.value = false;

      if (busquedaProducto.value.trim().length < 2) {
        productosEncontrados.value = [];
        return;
      }

      buscandoProductos.value = true;
      debounceTimer = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaProducto.value);
          productosEncontrados.value = data.productos || [];
        } catch (e) {
          console.error('Error buscando productos:', e);
        } finally {
          buscandoProductos.value = false;
          yaBusco.value = true;
        }
      }, 300);
    };

    const limpiarBusqueda = () => {
      busquedaProducto.value = '';
      productosEncontrados.value = [];
      yaBusco.value = false;
    };

    const formatMonto = (v) => Number(v || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const cargarCategorias = async () => {
      cargando.value = true;
      try {
        const response = await obtenerCategorias();
        categorias.value = response.data;
      } catch (error) {
        console.error('Error al obtener categorias', error);
      } finally {
        cargando.value = false;
      }
    };

    const toggleNuevaCategoria = () => {
      mostrarNuevaCategoria.value = !mostrarNuevaCategoria.value;
    };

    const irAProductos = (categoriaId) => {
      router.push({ name: 'ProductosPorCategoria', params: { categoriaId } });
    };

    const irACategoria = (categoriaId) => {
      if (categoriaId) router.push({ name: 'ProductosPorCategoria', params: { categoriaId } });
    };

    const agregarCategoria = async () => {
      if (nuevaCategoria.value.trim() === '') return;
      try {
        const response = await crearCategoria({ nombre: nuevaCategoria.value });
        categorias.value.push(response.data);
        nuevaCategoria.value = '';
        mostrarNuevaCategoria.value = false;
      } catch (error) {
        console.error('Error al agregar categoria', error);
      }
    };

    onMounted(cargarCategorias);

    return {
      categorias,
      nuevaCategoria,
      mostrarNuevaCategoria,
      irAProductos,
      irACategoria,
      agregarCategoria,
      toggleNuevaCategoria,
      cargando,
      busquedaProducto,
      productosEncontrados,
      buscandoProductos,
      yaBusco,
      onBuscarProducto,
      limpiarBusqueda,
      formatMonto,
      categoriaEditando,
      categoriaEditandoObj,
      nombreEditado,
      iniciarEdicionCategoria,
      cerrarEdicionCategoria,
      guardarEdicionCategoria,
      categoriaAEliminar,
      eliminando,
      confirmarEliminarCategoria,
      ejecutarEliminarCategoria,
      label,
    };
  },
};
</script>

<style scoped>
.hover-card {
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.hover-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.fixed-bottom {
  transition: transform 0.3s ease-in-out;
}

.fixed-bottom:not(.show) {
  transform: translateY(100%);
}
</style>
