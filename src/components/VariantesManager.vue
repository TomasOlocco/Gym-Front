<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h6 class="fw-bold mb-0"><i class="bi bi-grid-3x3 me-2"></i>Variantes (Talle / Color)</h6>
      <button @click="agregarFila" class="btn btn-sm btn-outline-primary">
        <i class="bi bi-plus-lg me-1"></i>Agregar variante
      </button>
    </div>

    <div v-if="filas.length === 0" class="text-center text-muted py-3">
      <i class="bi bi-tags display-6 d-block mb-2"></i>
      <small>Este producto no tiene variantes. Agregá talles, colores o géneros.</small>
    </div>

    <div v-else class="table-responsive">
      <table class="table table-sm align-middle">
        <thead class="table-light">
          <tr>
            <th>Talle</th>
            <th>Color</th>
            <th>Género</th>
            <th class="text-center">Stock</th>
            <th>Código de barras</th>
            <th class="text-center" style="width: 120px;">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(fila, idx) in filas" :key="fila._key">
            <td>
              <input v-model="fila.talle" type="text" class="form-control form-control-sm" placeholder="S, M, L, XL..." />
            </td>
            <td>
              <input v-model="fila.color" type="text" class="form-control form-control-sm" placeholder="Azul, Rojo..." />
            </td>
            <td>
              <select v-model="fila.genero" class="form-select form-select-sm">
                <option value="">—</option>
                <option value="femenino">Femenino</option>
                <option value="masculino">Masculino</option>
                <option value="bebe">Bebé</option>
                <option value="unisex">Unisex</option>
              </select>
            </td>
            <td>
              <input v-model.number="fila.stock" type="number" class="form-control form-control-sm text-center" min="0" />
            </td>
            <td>
              <input v-model="fila.codigoBarras" type="text" class="form-control form-control-sm" placeholder="Opcional" />
            </td>
            <td class="text-center">
              <button @click="verHistorial(idx)" class="btn btn-sm btn-outline-info me-1" title="Ver Historial" :disabled="!fila.id">
                <i class="bi bi-clock-history"></i>
              </button>
              <button @click="guardarFila(idx)" class="btn btn-sm btn-outline-success me-1" :disabled="guardando === idx" title="Guardar">
                <span v-if="guardando === idx" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-check-lg"></i>
              </button>
              <button @click="eliminarFila(idx)" class="btn btn-sm btn-outline-danger" :disabled="eliminando === idx" title="Eliminar">
                <span v-if="eliminando === idx" class="spinner-border spinner-border-sm"></span>
                <i v-else class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="mensaje" class="alert py-2 mt-2" :class="mensajeError ? 'alert-danger' : 'alert-success'">
      <small>{{ mensaje }}</small>
    </div>

    <!-- Modal Historial -->
    <div v-if="modalHistorial" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header py-2 bg-light">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-clock-history me-2 text-info"></i>
              Historial de SKU - {{ varianteHistorial?.talle || '-' }} / {{ varianteHistorial?.color || '-' }}
            </h6>
            <button class="btn-close btn-close-sm" @click="cerrarHistorial"></button>
          </div>
          <div class="modal-body">
            <div v-if="cargandoHistorial" class="text-center py-4">
              <div class="spinner-border text-info"></div>
            </div>
            <div v-else-if="historialFilas.length === 0" class="text-center py-4 text-muted">
              <i class="bi bi-clock display-6 d-block mb-2"></i>
              <p class="mb-0">Esta variante no tiene movimientos registrados.</p>
            </div>
            <div v-else class="list-group list-group-flush">
              <div v-for="h in historialFilas" :key="h.id" class="list-group-item px-0 py-2 border-bottom">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="badge" :class="badgeTipoMov(h.tipo)">{{ h.tipo }}</span>
                  <small class="text-muted">{{ new Date(h.fecha).toLocaleString('es-AR') }}</small>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <span class="small text-muted">{{ h.notas || 'Sin notas' }}</span>
                  <strong :class="h.cantidad > 0 ? 'text-success' : 'text-danger'">
                    {{ h.cantidad > 0 ? '+' : '' }}{{ h.cantidad }}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue';
import api from '@/services/api';

export default {
  name: 'VariantesManager',
  props: {
    productoId: { type: [Number, String], required: true },
  },
  emits: ['updated'],

  setup(props, { emit }) {
    const filas = ref([]);
    const guardando = ref(null);
    const eliminando = ref(null);
    const mensaje = ref('');
    const mensajeError = ref(false);
    let keyCounter = 0;

    // Historial
    const modalHistorial = ref(false);
    const varianteHistorial = ref(null);
    const historialFilas = ref([]);
    const cargandoHistorial = ref(false);

    const cargar = async () => {
      try {
        const { data } = await api.get(`/Productos/${props.productoId}/variantes`);
        filas.value = data.map(v => ({ ...v, _key: `existing-${v.id}` }));
      } catch (e) {
        console.error('Error cargando variantes:', e);
      }
    };

    watch(() => props.productoId, cargar, { immediate: true });

    const agregarFila = () => {
      filas.value.push({
        _key: `new-${++keyCounter}`,
        talle: '',
        color: '',
        genero: '',
        stock: 0,
        codigoBarras: '',
      });
    };

    const mostrarMsg = (text, esError = false) => {
      mensaje.value = text;
      mensajeError.value = esError;
      setTimeout(() => { mensaje.value = ''; }, 3000);
    };

    const guardarFila = async (idx) => {
      const fila = filas.value[idx];
      if (!fila.talle && !fila.color) {
        mostrarMsg('Ingresá al menos un talle o color.', true);
        return;
      }
      guardando.value = idx;
      try {
        const payload = {
          talle: fila.talle || null,
          color: fila.color || null,
          genero: fila.genero || null,
          stock: fila.stock || 0,
          codigoBarras: fila.codigoBarras || null,
        };
        if (fila.id) {
          await api.put(`/Productos/${props.productoId}/variantes/${fila.id}`, payload);
          mostrarMsg('Variante actualizada');
        } else {
          const { data } = await api.post(`/Productos/${props.productoId}/variantes`, payload);
          filas.value[idx] = { ...data, _key: `existing-${data.id}` };
          mostrarMsg('Variante creada');
        }
        emit('updated');
      } catch (e) {
        mostrarMsg(e.response?.data?.error || 'Error al guardar variante', true);
      } finally {
        guardando.value = null;
      }
    };

    const eliminarFila = async (idx) => {
      const fila = filas.value[idx];
      if (!fila.id) {
        filas.value.splice(idx, 1);
        return;
      }
      if (!window.confirm('Eliminar esta variante?')) return;
      eliminando.value = idx;
      try {
        await api.delete(`/Productos/${props.productoId}/variantes/${fila.id}`);
        filas.value.splice(idx, 1);
        mostrarMsg('Variante eliminada');
        emit('updated');
      } catch (e) {
        mostrarMsg(e.response?.data?.error || 'Error al eliminar', true);
      } finally {
        eliminando.value = null;
      }
    };

    const verHistorial = async (idx) => {
      const fila = filas.value[idx];
      if (!fila.id) return;
      varianteHistorial.value = fila;
      modalHistorial.value = true;
      cargandoHistorial.value = true;
      historialFilas.value = [];
      try {
        const { data } = await api.get(`/Productos/${props.productoId}/variantes/${fila.id}/historial`);
        historialFilas.value = data || [];
      } catch (e) {
        console.error('Error al cargar historial', e);
      } finally {
        cargandoHistorial.value = false;
      }
    };

    const cerrarHistorial = () => {
      modalHistorial.value = false;
      varianteHistorial.value = null;
    };

    const badgeTipoMov = (tipo) => {
      return {
        'bg-success': tipo === 'ingreso',
        'bg-primary': tipo === 'venta',
        'bg-warning text-dark': tipo === 'ajuste',
        'bg-info': tipo === 'devolucion'
      };
    };

    return { 
      filas, guardando, eliminando, mensaje, mensajeError, 
      modalHistorial, varianteHistorial, historialFilas, cargandoHistorial,
      agregarFila, guardarFila, eliminarFila, verHistorial, cerrarHistorial, badgeTipoMov 
    };
  },
};
</script>
