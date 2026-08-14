<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-1 text-tenant">
          <i class="bi bi-arrow-left-right me-2"></i>Movimientos de Stock
        </h1>
        <p class="text-muted mb-0">Historial de entradas y salidas de productos</p>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <router-link to="/actividad" class="btn btn-outline-primary btn-sm">
          <i class="bi bi-clock-history me-1"></i>Ver Actividad
        </router-link>
        <button
          @click="confirmarEliminacion"
          class="btn btn-outline-danger btn-sm"
          :disabled="eliminando || movimientos.length === 0"
        >
          <span v-if="eliminando" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-trash me-1"></i>Eliminar todo
        </button>
      </div>
    </div>

    <!-- Filtros -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body py-2 d-flex gap-2 flex-wrap align-items-center">
        <label class="form-label mb-0 fw-semibold small text-muted me-1">Período:</label>
        <select v-model="filtroDias" class="form-select form-select-sm" style="width: auto;" @change="cargarMovimientos">
          <option :value="0">Todo</option>
          <option :value="1">Hoy</option>
          <option :value="3">3 días</option>
          <option :value="7">7 días</option>
          <option :value="14">14 días</option>
          <option :value="30">30 días</option>
        </select>
        <label class="form-label mb-0 fw-semibold small text-muted ms-2 me-1">Tipo:</label>
        <select v-model="filtroTipo" class="form-select form-select-sm" style="width: auto;" @change="page = 1; cargarMovimientos()">
          <option value="">Todos</option>
          <option value="compra">Compras</option>
          <option value="venta">Ventas</option>
          <option value="ajuste">Ajustes</option>
        </select>
      </div>
    </div>

    <!-- Spinner de carga -->
    <div v-if="cargando" class="text-center py-5">
      <div class="spinner-border spinner-tenant" role="status"></div>
      <p class="mt-2 text-muted">Cargando movimientos...</p>
    </div>

    <!-- Mensaje sin movimientos -->
    <div v-else-if="movimientosFiltrados.length === 0" class="text-center py-5 text-muted">
      <i class="bi bi-inbox display-1 d-block mb-3"></i>
      <h5 class="fw-bold">Sin movimientos</h5>
      <p>No hay movimientos de stock registrados{{ filtroDias > 0 ? ` en los últimos ${filtroDias} días` : '' }}.</p>
    </div>

    <!-- Lista de movimientos -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-bold"><i class="bi bi-list-ul me-2"></i>Movimientos</h6>
        <span class="badge bg-secondary">{{ total }} registros</span>
      </div>
      <div class="card-body p-0">
        <div class="list-group list-group-flush">
          <div v-for="m in movimientosFiltrados" :key="m._id" class="list-group-item py-2 px-3">
            <div class="d-flex align-items-center gap-2">
              <div class="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                :class="m.difference < 0 ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'"
                style="width: 36px; height: 36px;">
                <i :class="m.difference < 0 ? 'bi-arrow-down' : 'bi-arrow-up'" class="bi"></i>
              </div>
              <div class="flex-grow-1">
                <div class="d-flex justify-content-between align-items-center">
                  <strong style="font-size: 0.9rem;">{{ m.productId?.nombre || 'Producto desconocido' }}</strong>
                  <div class="d-flex align-items-center gap-2">
                    <span class="badge" :class="tipoBadge(m.tipo)">{{ tipoLabel(m.tipo) }}</span>
                    <span class="fw-bold" :class="m.difference < 0 ? 'text-danger' : 'text-success'">
                      {{ m.difference > 0 ? '+' : '' }}{{ m.difference }}
                    </span>
                  </div>
                </div>
                <div class="text-muted small d-flex gap-3">
                  <span>{{ m.previousStock }} → {{ m.newStock }}</span>
                  <span v-if="m.precioCompra">Compra: ${{ m.precioCompra }}</span>
                  <span>{{ formatFecha(m.date) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Paginación -->
    <div v-if="pages > 1" class="d-flex justify-content-center mt-3 gap-2">
      <button class="btn btn-sm btn-outline-secondary" :disabled="page <= 1" @click="page--; cargarMovimientos()">
        <i class="bi bi-chevron-left"></i> Anterior
      </button>
      <span class="btn btn-sm btn-light disabled">{{ page }} / {{ pages }}</span>
      <button class="btn btn-sm btn-outline-secondary" :disabled="page >= pages" @click="page++; cargarMovimientos()">
        Siguiente <i class="bi bi-chevron-right"></i>
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { obtenerMovimientosDeStock, eliminarMovimientosStock } from '@/services/stockMovementsService';

export default {
  name: 'StockMovementsView',

  setup() {
    const movimientos = ref([]);
    const cargando = ref(false);
    const eliminando = ref(false);
    const page = ref(1);
    const limit = ref(20);
    const total = ref(0);
    const pages = ref(1);
    const filtroDias = ref(7);
    const filtroTipo = ref('');

    const movimientosFiltrados = computed(() => movimientos.value);

    const cargarMovimientos = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerMovimientosDeStock(page.value, limit.value, filtroDias.value || null, filtroTipo.value || null);
        movimientos.value = data.movimientos;
        total.value = data.total;
        pages.value = data.pages || 1;
      } catch (e) {
        console.error('Error al obtener movimientos:', e);
      } finally {
        cargando.value = false;
      }
    };

    const confirmarEliminacion = async () => {
      if (!confirm('¿Eliminar TODOS los movimientos de stock? Esta acción no se puede deshacer.')) return;
      eliminando.value = true;
      try {
        await eliminarMovimientosStock();
        movimientos.value = [];
        total.value = 0;
      } catch (e) {
        alert('No se pudieron eliminar los movimientos.');
      } finally {
        eliminando.value = false;
      }
    };

    const tipoLabel = (tipo) => {
      const labels = { compra: 'Compra', venta: 'Venta', ajuste: 'Ajuste', reposicion: 'Reposición' };
      return labels[tipo] || tipo || 'Otro';
    };

    const tipoBadge = (tipo) => {
      const badges = { compra: 'bg-primary', venta: 'bg-success', ajuste: 'bg-warning text-dark', reposicion: 'bg-info' };
      return badges[tipo] || 'bg-secondary';
    };

    const formatFecha = (fecha) => {
      if (!fecha) return '';
      const d = new Date(fecha);
      return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }) + ' ' +
        d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    };

    onMounted(cargarMovimientos);

    return {
      movimientos,
      movimientosFiltrados,
      cargando,
      eliminando,
      page,
      limit,
      total,
      pages,
      filtroDias,
      filtroTipo,
      cargarMovimientos,
      confirmarEliminacion,
      tipoLabel,
      tipoBadge,
      formatFecha,
    };
  },
};
</script>

<style scoped>
.list-group-item {
  transition: background 0.15s;
}
.list-group-item:hover {
  background-color: #f8f9fa;
}
</style>
