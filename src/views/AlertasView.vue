<template>
  <div class="container mt-4">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-bell-fill me-2"></i>Alertas de Pago
          <span v-if="noLeidas > 0" class="badge bg-danger fs-6 align-middle">{{ noLeidas }}</span>
        </h1>
        <small class="text-muted">Notificaciones de cuotas por vencer y pagos pendientes de clientes</small>
      </div>
      <div class="d-flex gap-2">
        <button
          v-if="noLeidas > 0"
          @click="marcarTodasComoLeidas"
          class="btn btn-outline-success"
        >
          <i class="bi bi-check-all me-2"></i>Marcar todas como leidas
        </button>
        <!-- Filtro -->
        <select v-model="filtro" class="form-select" style="width: auto;" @change="cargarAlertas(true)">
          <option value="false">No leidas</option>
          <option value="true">Leidas</option>
          <option value="todas">Todas</option>
        </select>
      </div>
    </div>

    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando alertas...</appSpinner>

    <!-- Notificaciones del sistema -->
    <div v-if="!cargando" class="row g-3 mb-4">
      <div v-if="cuotasVencidas > 0" class="col-12 col-md-6">
        <div class="card border-0 shadow-sm border-start border-4 border-warning">
          <div class="card-body d-flex align-items-center gap-3">
            <i class="bi bi-clock-history fs-2 text-warning"></i>
            <div>
              <h6 class="fw-bold mb-0">{{ cuotasVencidas }} cuota(s) vencida(s)</h6>
              <small class="text-muted">Cuotas impagas de hace más de 30 días</small>
            </div>
            <router-link to="/clientes" class="btn btn-sm btn-outline-warning ms-auto">Ver</router-link>
          </div>
        </div>
      </div>
      <div v-if="pedidosAtrasados > 0" class="col-12 col-md-6">
        <div class="card border-0 shadow-sm border-start border-4 border-info">
          <div class="card-body d-flex align-items-center gap-3">
            <i class="bi bi-clipboard2-x fs-2 text-info"></i>
            <div>
              <h6 class="fw-bold mb-0">{{ pedidosAtrasados }} pedido(s) atrasado(s)</h6>
              <small class="text-muted">Pedidos pendientes de hace más de 7 días</small>
            </div>
            <router-link to="/pedidos" class="btn btn-sm btn-outline-info ms-auto">Ver</router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Sin alertas -->
    <div v-if="!cargando && alertas.length === 0" class="text-center py-5">
      <i class="bi bi-bell-slash display-1 text-muted"></i>
      <p class="fs-5 text-muted mt-3">
        {{ filtro === 'false' ? 'No tenes alertas nuevas' : 'No hay alertas para mostrar' }}
      </p>
    </div>

    <!-- Lista de alertas -->
    <div v-if="!cargando && alertas.length > 0" class="d-flex flex-column gap-3">
      <div
        v-for="alerta in alertas"
        :key="alerta._id"
        :class="['card border-0 shadow-sm', !alerta.leido && 'border-start border-4 border-warning']"
      >
        <div class="card-body d-flex flex-column flex-md-row align-items-start gap-3">
          <!-- Icono de estado -->
          <div class="flex-shrink-0">
            <div :class="['icono-estado', `estado-${alerta.estado}`]">
              <i :class="['bi', iconoEstado(alerta.estado)]"></i>
            </div>
          </div>

          <!-- Info -->
          <div class="flex-grow-1">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h5 class="fw-bold mb-1">
                  {{ alerta.cliente?.nombre }} {{ alerta.cliente?.apellido || '' }}
                  <span :class="['badge ms-2', badgeEstado(alerta.estado)]">
                    {{ textoEstado(alerta.estado) }}
                  </span>
                </h5>
                <p class="mb-1">
                  <i class="bi bi-cash me-1"></i>
                  Monto: <strong :class="alerta.estado === 'approved' ? 'text-success' : 'text-warning'">${{ formatearMonto(alerta.monto) }}</strong>
                </p>
                <p class="mb-1 text-muted small">
                  <i class="bi bi-card-checklist me-1"></i>{{ alerta.detalle || 'Sin detalle' }}
                </p>
                <p class="mb-0 text-muted small" v-if="alerta.cuotasPagadas > 0">
                  <i class="bi bi-check-circle me-1 text-success"></i>{{ alerta.cuotasPagadas }} cuota/s pagada/s automaticamente
                </p>
              </div>
              <small class="text-muted text-nowrap ms-2">
                {{ formatearFechaHora(alerta.createdAt) }}
              </small>
            </div>

            <!-- Telefono del cliente -->
            <div v-if="alerta.cliente?.telefono" class="mt-1">
              <a :href="'tel:' + alerta.cliente.telefono" class="text-decoration-none small">
                <i class="bi bi-telephone me-1"></i>{{ alerta.cliente.telefono }}
              </a>
            </div>
          </div>

          <!-- Acciones -->
          <div class="d-flex flex-column gap-1">
            <button
              v-if="!alerta.leido"
              @click="marcarComoLeida(alerta)"
              class="btn btn-sm btn-outline-success"
              title="Marcar como leida"
            >
              <i class="bi bi-check2"></i>
            </button>
            <button
              @click="verCliente(alerta.clienteId)"
              class="btn btn-sm btn-outline-primary"
              title="Ver cliente"
            >
              <i class="bi bi-person"></i>
            </button>
            <button
              @click="borrarAlerta(alerta)"
              class="btn btn-sm btn-outline-danger"
              title="Eliminar"
            >
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Resumen general de deudas -->
    <div class="card border-0 shadow-sm mt-4" v-if="resumen">
      <div class="card-header bg-white">
        <h5 class="mb-0 fw-bold"><i class="bi bi-bar-chart me-2"></i>Resumen general de deudas</h5>
      </div>
      <div class="card-body">
        <div class="row g-3 mb-3">
          <div class="col-6 col-md-4">
            <div class="text-center">
              <h3 class="fw-bold text-danger mb-0">${{ formatearMonto(resumen.totalGeneral) }}</h3>
              <small class="text-muted">Deuda total</small>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="text-center">
              <h3 class="fw-bold mb-0 text-tenant">{{ resumen.clientesConDeuda }}</h3>
              <small class="text-muted">Clientes con deuda</small>
            </div>
          </div>
        </div>

        <!-- Top deudores -->
        <div v-if="resumen.clientes && resumen.clientes.length > 0">
          <h6 class="text-muted mb-2">Clientes con deuda pendiente</h6>
          <div class="table-responsive">
            <table class="table table-sm table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>Cliente</th>
                  <th class="text-end">Deuda</th>
                  <th class="text-center">Cuotas</th>
                  <th class="text-center">Accion</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in resumen.clientes" :key="c._id">
                  <td>
                    <strong>{{ c.nombre }} {{ c.apellido || '' }}</strong>
                    <small class="text-muted d-block" v-if="c.telefono">{{ c.telefono }}</small>
                  </td>
                  <td class="text-end fw-bold text-danger">${{ formatearMonto(c.totalDeuda) }}</td>
                  <td class="text-center">
                    <span class="badge bg-warning text-dark">{{ c.cuotasPendientes }}</span>
                  </td>
                  <td class="text-center">
                    <button @click="verCliente(c._id)" class="btn btn-sm btn-outline-primary">
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Vencimientos de lotes -->
    <div v-if="vencimientos" class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <h5 class="fw-bold mb-3"><i class="bi bi-calendar-x me-2 text-danger"></i>Vencimientos de lotes</h5>

        <div v-if="vencimientos.vencidos && vencimientos.vencidos.length > 0" class="mb-3">
          <h6 class="text-danger fw-semibold"><i class="bi bi-exclamation-triangle me-1"></i>Vencidos ({{ vencimientos.vencidos.length }})</h6>
          <div class="list-group list-group-flush">
            <div v-for="l in vencimientos.vencidos" :key="l._id" class="list-group-item d-flex justify-content-between align-items-center py-2">
              <div>
                <strong>{{ l.producto?.nombre || 'Producto' }}</strong>
                <small class="text-muted d-block">Venció: {{ formatearFechaHora(l.fechaVencimiento) }} — Cant: {{ l.cantidad }}</small>
              </div>
              <button @click="darDeBajaLoteAlerta(l)" class="btn btn-sm btn-outline-danger" :disabled="dandoBajaLote">
                <i class="bi bi-x-circle me-1"></i>Dar de baja
              </button>
            </div>
          </div>
        </div>

        <div v-if="vencimientos.proximosVencer && vencimientos.proximosVencer.length > 0">
          <h6 class="text-warning fw-semibold"><i class="bi bi-clock me-1"></i>Próximos a vencer ({{ vencimientos.proximosVencer.length }})</h6>
          <div class="list-group list-group-flush">
            <div v-for="l in vencimientos.proximosVencer" :key="l._id" class="list-group-item d-flex justify-content-between align-items-center py-2">
              <div>
                <strong>{{ l.producto?.nombre || 'Producto' }}</strong>
                <small class="text-muted d-block">Vence: {{ formatearFechaHora(l.fechaVencimiento) }} — Cant: {{ l.cantidad }} — {{ l.diasRestantes }} días</small>
              </div>
              <span class="badge bg-warning text-dark">{{ l.diasRestantes }}d</span>
            </div>
          </div>
        </div>

        <p v-if="(!vencimientos.vencidos || vencimientos.vencidos.length === 0) && (!vencimientos.proximosVencer || vencimientos.proximosVencer.length === 0)" class="text-muted text-center py-2 mb-0">
          No hay lotes por vencer ni vencidos
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerAlertas, marcarLeida, marcarTodasLeidas, eliminarAlerta, contarAlertas } from '@/services/alertaService';
import { obtenerResumenGeneral } from '@/services/cuotaService';
import { desactivarLote } from '@/services/loteService';
import api from '@/services/api';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'AlertasView',
  components: { appSpinner },

  setup() {
    const router = useRouter();
    const alertas = ref([]);
    const noLeidas = ref(0);
    const cargando = ref(false);
    const filtro = ref('false');
    const resumen = ref(null);
    const cuotasVencidas = ref(0);
    const pedidosAtrasados = ref(0);
    const vencimientos = ref(null);
    const dandoBajaLote = ref(false);
    let intervalo = null;

    // Cargar alertas (mostrarSpinner solo en la primera carga)
    const cargarAlertas = async (mostrarSpinner = false) => {
      if (mostrarSpinner) cargando.value = true;
      try {
        const { data } = await obtenerAlertas(filtro.value);
        alertas.value = data.alertas || [];
        noLeidas.value = data.noLeidas || 0;
      } catch (err) {
        console.error('Error al cargar alertas:', err);
      } finally {
        cargando.value = false;
      }
    };

    // Cargar notificaciones del sistema (cuotas vencidas, pedidos atrasados)
    const cargarNotificaciones = async () => {
      try {
        const { data } = await contarAlertas();
        cuotasVencidas.value = data.cuotasVencidas || 0;
        pedidosAtrasados.value = data.pedidosAtrasados || 0;
      } catch (err) {
        console.error('Error al cargar notificaciones:', err);
      }
    };

    // Cargar resumen general
    const cargarResumen = async () => {
      try {
        const { data } = await obtenerResumenGeneral();
        resumen.value = data;
      } catch (err) {
        console.error('Error al cargar resumen:', err);
      }
    };

    // Cargar vencimientos de lotes
    const cargarVencimientos = async () => {
      try {
        const { data } = await api.get('/Alertas/vencimientos');
        vencimientos.value = data;
      } catch (err) {
        console.error('Error al cargar vencimientos:', err);
      }
    };

    const darDeBajaLoteAlerta = async (lote) => {
      dandoBajaLote.value = true;
      try {
        await desactivarLote(lote._id);
        await cargarVencimientos();
      } catch (e) { console.error(e); }
      dandoBajaLote.value = false;
    };

    // Marcar como leida
    const marcarComoLeida = async (alerta) => {
      try {
        await marcarLeida(alerta._id);
        alerta.leido = true;
        noLeidas.value = Math.max(0, noLeidas.value - 1);
      } catch (err) {
        console.error('Error:', err);
      }
    };

    // Marcar todas
    const marcarTodasComoLeidas = async () => {
      try {
        await marcarTodasLeidas();
        alertas.value.forEach((a) => { a.leido = true; });
        noLeidas.value = 0;
      } catch (err) {
        console.error('Error:', err);
      }
    };

    // Borrar
    const borrarAlerta = async (alerta) => {
      if (!window.confirm('Eliminar esta alerta?')) return;
      try {
        await eliminarAlerta(alerta._id);
        alertas.value = alertas.value.filter((a) => a._id !== alerta._id);
        if (!alerta.leido) noLeidas.value = Math.max(0, noLeidas.value - 1);
      } catch (err) {
        console.error('Error:', err);
      }
    };

    // Navegar
    const verCliente = (id) => {
      router.push({ name: 'clienteDetalle', params: { id } });
    };

    // Helpers
    const formatearMonto = (monto) =>
      Number(monto || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const formatearFechaHora = (fecha) => {
      if (!fecha) return '';
      const d = new Date(fecha);
      return d.toLocaleDateString('es-AR', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
      });
    };

    const iconoEstado = (estado) => {
      const map = { approved: 'bi-check-circle-fill', pending: 'bi-clock-fill', rejected: 'bi-x-circle-fill' };
      return map[estado] || 'bi-question-circle-fill';
    };

    const badgeEstado = (estado) => {
      const map = { approved: 'bg-success', pending: 'bg-warning text-dark', rejected: 'bg-danger' };
      return map[estado] || 'bg-secondary';
    };

    const textoEstado = (estado) => {
      const map = { approved: 'Aprobado', pending: 'Pendiente', rejected: 'Rechazado' };
      return map[estado] || estado;
    };

    onMounted(() => {
      cargarAlertas(true);
      cargarResumen();
      cargarNotificaciones();
      cargarVencimientos();
      // Polling cada 30 segundos (sin mostrar spinner)
      intervalo = setInterval(() => { cargarAlertas(false); cargarNotificaciones(); }, 30000);
    });

    onUnmounted(() => {
      if (intervalo) clearInterval(intervalo);
    });

    return {
      alertas, noLeidas, cargando, filtro, resumen,
      cuotasVencidas, pedidosAtrasados,
      vencimientos, dandoBajaLote,
      cargarAlertas, marcarComoLeida, marcarTodasComoLeidas,
      borrarAlerta, verCliente, darDeBajaLoteAlerta,
      formatearMonto, formatearFechaHora,
      iconoEstado, badgeEstado, textoEstado,
    };
  },
};
</script>

<style scoped>
.icono-estado {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}
.estado-approved {
  background-color: #e8f5e9;
  color: #2e7d32;
}
.estado-pending {
  background-color: #fff8e1;
  color: #f57f17;
}
.estado-rejected {
  background-color: #ffebee;
  color: #c62828;
}
</style>
