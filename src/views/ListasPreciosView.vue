<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0"><i class="bi bi-tags me-2 text-tenant"></i>Listas de Precios</h2>
      <button class="btn btn-tenant" @click="mostrarModal = true">
        <i class="bi bi-plus-lg me-1"></i>Nueva Lista
      </button>
    </div>

    <!-- Listado -->
    <div v-if="cargando" class="text-center py-5">
      <div class="spinner-border text-tenant"></div>
    </div>

    <div v-else-if="listas.length === 0" class="text-center text-muted py-5">
      <i class="bi bi-tags display-4"></i>
      <p class="mt-2">No hay listas de precios creadas</p>
    </div>

    <div v-else class="row g-3">
      <div v-for="lista in listas" :key="lista.id" class="col-md-6 col-lg-4">
        <div class="card h-100" :class="{ 'border-tenant': lista.esDefault }">
          <div class="card-body">
            <div class="d-flex justify-content-between">
              <h5 class="card-title mb-1">
                {{ lista.nombre }}
                <span v-if="lista.esDefault" class="badge bg-tenant ms-1">Default</span>
              </h5>
              <div class="dropdown">
                <button class="btn btn-sm btn-link text-muted" data-bs-toggle="dropdown">
                  <i class="bi bi-three-dots-vertical"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-item" href="#" @click.prevent="editarLista(lista)">
                    <i class="bi bi-pencil me-2"></i>Editar</a></li>
                  <li><a class="dropdown-item text-danger" href="#" @click.prevent="eliminar(lista.id)">
                    <i class="bi bi-trash me-2"></i>Eliminar</a></li>
                </ul>
              </div>
            </div>
            <p class="text-muted small mb-2">{{ lista.descripcion || 'Sin descripción' }}</p>
            <div class="d-flex gap-3 small text-muted">
              <span><i class="bi bi-box me-1"></i>{{ lista._count?.precios || 0 }} productos</span>
              <span><i class="bi bi-people me-1"></i>{{ lista._count?.clientes || 0 }} clientes</span>
            </div>
          </div>
          <div class="card-footer bg-transparent">
            <router-link :to="`/listas-precios/${lista.id}`" class="btn btn-sm btn-outline-tenant w-100">
              Ver precios
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear/editar -->
    <div v-if="mostrarModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editando ? 'Editar' : 'Nueva' }} Lista de Precios</h5>
            <button type="button" class="btn-close" @click="cerrarModal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Nombre</label>
              <input v-model="form.nombre" type="text" class="form-control" />
            </div>
            <div class="mb-3">
              <label class="form-label">Descripción</label>
              <input v-model="form.descripcion" type="text" class="form-control" />
            </div>
            <div class="form-check">
              <input v-model="form.esDefault" class="form-check-input" type="checkbox" id="esDefault" />
              <label class="form-check-label" for="esDefault">Lista por defecto</label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-tenant" @click="guardar" :disabled="guardando || !form.nombre">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editando ? 'Guardar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { obtenerListasPrecios, crearListaPrecios, actualizarListaPrecios, eliminarListaPrecios } from '@/services/listasPreciosService';

export default {
  name: 'ListasPreciosView',
  setup() {
    const listas = ref([]);
    const cargando = ref(true);
    const mostrarModal = ref(false);
    const guardando = ref(false);
    const editando = ref(null);
    const form = ref({ nombre: '', descripcion: '', esDefault: false });

    const cargar = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerListasPrecios();
        listas.value = data;
      } catch (err) {
        console.error(err);
      } finally {
        cargando.value = false;
      }
    };

    const guardar = async () => {
      guardando.value = true;
      try {
        if (editando.value) {
          await actualizarListaPrecios(editando.value, form.value);
        } else {
          await crearListaPrecios(form.value);
        }
        cerrarModal();
        await cargar();
      } catch (err) {
        console.error(err);
      } finally {
        guardando.value = false;
      }
    };

    const editarLista = (lista) => {
      editando.value = lista.id;
      form.value = { nombre: lista.nombre, descripcion: lista.descripcion || '', esDefault: lista.esDefault };
      mostrarModal.value = true;
    };

    const eliminar = async (id) => {
      if (!confirm('¿Eliminar esta lista de precios?')) return;
      try {
        await eliminarListaPrecios(id);
        await cargar();
      } catch (err) {
        console.error(err);
      }
    };

    const cerrarModal = () => {
      mostrarModal.value = false;
      editando.value = null;
      form.value = { nombre: '', descripcion: '', esDefault: false };
    };

    onMounted(cargar);

    return { listas, cargando, mostrarModal, guardando, editando, form, guardar, editarLista, eliminar, cerrarModal };
  },
};
</script>
