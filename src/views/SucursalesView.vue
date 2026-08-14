<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h3 class="fw-bold mb-0"><i class="bi bi-building me-2 text-tenant"></i>Sucursales</h3>
      <button @click="abrirFormulario()" class="btn btn-success">
        <i class="bi bi-plus-circle me-1"></i>Nueva Sucursal
      </button>
    </div>

    <div v-if="cargando" class="text-center py-5"><appSpinner /></div>

    <div v-else class="row g-3">
      <div v-for="s in sucursales" :key="s._id" class="col-12 col-md-6 col-lg-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h5 class="fw-bold mb-1">{{ s.nombre }}</h5>
                <p v-if="s.direccion" class="text-muted small mb-1"><i class="bi bi-geo-alt me-1"></i>{{ s.direccion }}</p>
                <p v-if="s.telefono" class="text-muted small mb-0"><i class="bi bi-telephone me-1"></i>{{ s.telefono }}</p>
              </div>
              <span class="badge" :class="s.activa ? 'bg-success' : 'bg-secondary'">{{ s.activa ? 'Activa' : 'Inactiva' }}</span>
            </div>
          </div>
          <div class="card-footer bg-transparent border-top-0 d-flex gap-2">
            <button @click="abrirFormulario(s)" class="btn btn-sm btn-outline-secondary"><i class="bi bi-pencil me-1"></i>Editar</button>
            <button @click="borrar(s)" class="btn btn-sm btn-outline-danger"><i class="bi bi-trash me-1"></i>Eliminar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Comparativa -->
    <div v-if="comparativa" class="card border-0 shadow-sm mt-4">
      <div class="card-body">
        <h5 class="fw-bold mb-3"><i class="bi bi-bar-chart me-2 text-info"></i>Comparativa de ventas (últimos 30 días)</h5>
        <table class="table table-sm table-striped">
          <thead><tr><th>Sucursal</th><th class="text-end">Total ventas</th><th class="text-end">Cant. ventas</th></tr></thead>
          <tbody>
            <tr v-for="c in comparativa" :key="c.sucursalId">
              <td>{{ c.nombre }}</td>
              <td class="text-end fw-bold">${{ Number(c._sum?.total || 0).toLocaleString('es-AR') }}</td>
              <td class="text-end">{{ c._count || 0 }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal formulario -->
    <teleport to="body">
      <div v-if="mostrarForm" class="modal-overlay" @click.self="mostrarForm = false">
        <div class="modal-box shadow-lg" style="max-width: 500px;">
          <h5 class="fw-bold mb-3">{{ editando ? 'Editar Sucursal' : 'Nueva Sucursal' }}</h5>
          <div class="mb-3">
            <label class="form-label fw-semibold">Nombre *</label>
            <input v-model="form.nombre" type="text" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Dirección</label>
            <input v-model="form.direccion" type="text" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Teléfono</label>
            <input v-model="form.telefono" type="text" class="form-control" />
          </div>
          <div class="mb-3 form-check">
            <input v-model="form.activa" type="checkbox" class="form-check-input" id="activa" />
            <label class="form-check-label" for="activa">Activa</label>
          </div>
          <div class="d-flex justify-content-end gap-2">
            <button @click="mostrarForm = false" class="btn btn-secondary">Cancelar</button>
            <button @click="guardar" class="btn btn-success" :disabled="!form.nombre.trim() || guardando">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editando ? 'Guardar' : 'Crear' }}
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import { obtenerSucursales, crearSucursal, actualizarSucursal, eliminarSucursal, estadisticasComparativa } from '@/services/sucursalService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'SucursalesView',
  components: { appSpinner },
  setup() {
    const sucursales = ref([]);
    const cargando = ref(true);
    const comparativa = ref(null);
    const mostrarForm = ref(false);
    const editando = ref(null);
    const guardando = ref(false);
    const form = reactive({ nombre: '', direccion: '', telefono: '', activa: true });

    const cargar = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerSucursales();
        sucursales.value = data;
      } catch (e) { console.error(e); }
      cargando.value = false;
    };

    const cargarComparativa = async () => {
      try {
        const { data } = await estadisticasComparativa();
        comparativa.value = data;
      } catch (e) { console.error(e); }
    };

    const abrirFormulario = (s = null) => {
      if (s) {
        editando.value = s._id;
        form.nombre = s.nombre;
        form.direccion = s.direccion || '';
        form.telefono = s.telefono || '';
        form.activa = s.activa;
      } else {
        editando.value = null;
        form.nombre = ''; form.direccion = ''; form.telefono = ''; form.activa = true;
      }
      mostrarForm.value = true;
    };

    const guardar = async () => {
      guardando.value = true;
      try {
        if (editando.value) await actualizarSucursal(editando.value, { ...form });
        else await crearSucursal({ ...form });
        mostrarForm.value = false;
        await cargar();
      } catch (e) { console.error(e); alert('Error al guardar'); }
      guardando.value = false;
    };

    const borrar = async (s) => {
      if (!window.confirm(`¿Eliminar sucursal "${s.nombre}"?`)) return;
      try {
        await eliminarSucursal(s._id);
        sucursales.value = sucursales.value.filter(x => x._id !== s._id);
      } catch (e) { console.error(e); alert('Error al eliminar'); }
    };

    onMounted(() => { cargar(); cargarComparativa(); });

    return { sucursales, cargando, comparativa, mostrarForm, editando, guardando, form, abrirFormulario, guardar, borrar };
  },
};
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; }
.modal-box { background: white; border-radius: 16px; padding: 1.5rem; width: 95%; }
</style>
