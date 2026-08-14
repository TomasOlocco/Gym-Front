<template>
  <div class="container mt-4">
    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando datos del cliente...</appSpinner>

    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger shadow-sm">
      <i class="bi bi-exclamation-octagon me-2"></i>{{ error }}
    </div>

    <template v-else-if="cliente">
      <!-- Header del cliente -->
      <div class="card border-0 shadow-sm mb-4" style="border-top: 4px solid var(--primary-color) !important;">
        <div class="card-body">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3">
            <!-- Info -->
            <div class="d-flex align-items-center gap-3">
              <div class="avatar-lg">{{ iniciales }}</div>
              <div>
                <h2 class="fw-bold mb-1">{{ cliente.nombre }} {{ cliente.apellido || '' }}</h2>
                <p class="text-muted mb-0" v-if="cliente.telefono">
                  <i class="bi bi-telephone me-1"></i>{{ cliente.telefono }}
                </p>
                <small class="text-muted">
                  <i class="bi bi-calendar me-1"></i>Cliente desde {{ formatearFecha(cliente.createdAt) }}
                </small>
              </div>
            </div>

            <!-- Acciones -->
            <div class="d-flex flex-wrap gap-2">
              <router-link
                :to="{ name: 'nuevaVenta', params: { id: cliente._id } }"
                class="btn btn-tenant shadow-sm"
              >
                <i class="bi bi-cart-plus me-2"></i>Nueva Venta
              </router-link>
              <button
                @click="enviarResumenWhatsApp"
                class="btn btn-outline-success"
                :disabled="!cliente.telefono"
                :title="!cliente.telefono ? 'Edita el cliente y agrega un número de teléfono' : 'Enviar resumen por WhatsApp'"
              >
                <i class="bi bi-whatsapp me-2"></i>Resumen deuda
              </button>
              <button @click="volver" class="btn btn-outline-secondary">
                <i class="bi bi-arrow-left me-2"></i>Volver
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tarjetas de resumen -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 text-center">
            <div class="card-body">
              <i class="bi bi-currency-dollar display-6 text-danger"></i>
              <h3 class="fw-bold mt-2 mb-0" :class="cliente.totalDeuda > 0 ? 'text-danger' : 'text-success'">
                ${{ formatearMonto(cliente.totalDeuda) }}
              </h3>
              <small class="text-muted">Deuda total</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 text-center">
            <div class="card-body">
              <i class="bi bi-check-circle display-6 text-success"></i>
              <h3 class="fw-bold mt-2 mb-0 text-success">${{ formatearMonto(cliente.totalPagado) }}</h3>
              <small class="text-muted">Total pagado</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 text-center">
            <div class="card-body">
              <i class="bi bi-receipt display-6 text-tenant"></i>
              <h3 class="fw-bold mt-2 mb-0">{{ cliente.ventas?.length || 0 }}</h3>
              <small class="text-muted">Ventas</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 text-center">
            <div class="card-body">
              <i class="bi bi-clock-history display-6 text-warning"></i>
              <h3 class="fw-bold mt-2 mb-0">{{ cuotasPendientesTotal }}</h3>
              <small class="text-muted">Cuotas pendientes</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Boton pagar todo (si hay deuda) -->
      <div v-if="cliente.totalDeuda > 0" class="d-flex justify-content-end mb-3">
        <button @click="pagarTodasLasCuotas" class="btn btn-success btn-lg shadow-sm" :disabled="pagando">
          <span v-if="pagando" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-cash-coin me-2"></i>
          Registrar pago total (${{ formatearMonto(cliente.totalDeuda) }})
        </button>
      </div>

      <!-- Tabs: Ventas / Cuotas Pendientes / Vehículos -->
      <ul class="nav nav-tabs mb-3" role="tablist">
        <li class="nav-item">
          <button
            :class="['nav-link', tabActiva === 'ventas' && 'active']"
            @click="tabActiva = 'ventas'"
          >
            <i class="bi bi-bag me-1"></i>Historial de Ventas
          </button>
        </li>
        <li class="nav-item">
          <button
            :class="['nav-link', tabActiva === 'cuotas' && 'active']"
            @click="tabActiva = 'cuotas'"
          >
            <i class="bi bi-cash-stack me-1"></i>Cuotas Pendientes
            <span v-if="cuotasPendientesTotal > 0" class="badge bg-danger ms-1">{{ cuotasPendientesTotal }}</span>
          </button>
        </li>
        <li class="nav-item">
          <button
            :class="['nav-link', tabActiva === 'vehiculos' && 'active']"
            @click="tabActiva = 'vehiculos'; cargarVehiculos()"
          >
            <i class="bi bi-truck me-1"></i>Vehículos
            <span v-if="vehiculos.length > 0" class="badge bg-info ms-1">{{ vehiculos.length }}</span>
          </button>
        </li>
      </ul>

      <!-- Tab: Ventas -->
      <div v-if="tabActiva === 'ventas'">
        <div v-if="!cliente.ventas || cliente.ventas.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-bag-x display-4"></i>
          <p class="mt-2">Este cliente no tiene ventas registradas</p>
        </div>

        <div v-else class="d-flex flex-column gap-3">
          <div v-for="venta in cliente.ventas" :key="venta._id" class="card border-0 shadow-sm">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
              <div>
                <strong>Venta #{{ venta._id }}</strong>
                <span class="text-muted ms-2">{{ formatearFecha(venta.fecha) }}</span>
              </div>
              <div class="d-flex align-items-center gap-2 flex-wrap justify-content-end">
                <!-- Tipo de pago -->
                <span
                  v-if="venta.tipoPago === 'cuenta_corriente'"
                  class="badge bg-warning text-dark"
                  title="Cuenta corriente: paga después"
                >
                  <i class="bi bi-clock me-1"></i>Cta. Cte.
                </span>
                <span
                  v-else
                  class="badge bg-success"
                  title="Pago inmediato"
                >
                  <i class="bi bi-cash-coin me-1"></i>Efectivo
                </span>
                <!-- Estado de pago -->
                <span class="badge fs-6" :class="ventaPagada(venta) ? 'bg-success' : 'bg-danger'">
                  {{ ventaPagada(venta) ? 'Pagada' : 'Pendiente' }}
                </span>
                <span class="fw-bold fs-5">${{ formatearMonto(venta.total) }}</span>
              </div>
            </div>
            <div class="card-body">
              <!-- Items de la venta -->
              <div class="table-responsive">
                <table class="table table-sm mb-3">
                  <thead class="table-light">
                    <tr>
                      <th>Producto</th>
                      <th class="text-center">Cant.</th>
                      <th class="text-end">Precio</th>
                      <th class="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in venta.items" :key="item._id">
                      <td>{{ item.producto?.nombre || 'Producto eliminado' }}</td>
                      <td class="text-center">{{ item.cantidad }}</td>
                      <td class="text-end">${{ formatearMonto(item.precioUnitario) }}</td>
                      <td class="text-end fw-bold">${{ formatearMonto(item.subtotal) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Cuotas de esta venta -->
              <div v-if="venta.cuotas && venta.cuotas.length > 1" class="mt-2">
                <small class="text-muted">
                  <i class="bi bi-calendar3 me-1"></i>
                  Cuotas: {{ venta.cuotas.filter(c => c.pagada).length }}/{{ venta.cantidadCuotas }} pagadas
                </small>
              </div>
              <div v-else-if="venta.cuotas && venta.cuotas.length === 1" class="mt-2">
                <small :class="venta.cuotas[0].pagada ? 'text-success' : 'text-warning'">
                  <i :class="['bi me-1', venta.cuotas[0].pagada ? 'bi-check-circle' : 'bi-clock']"></i>
                  Contado {{ venta.cuotas[0].pagada ? '(Pagado)' : '(Pendiente)' }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab: Cuotas Pendientes -->
      <div v-if="tabActiva === 'cuotas'">
        <div v-if="cuotasPendientes.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-emoji-smile display-4 text-success"></i>
          <p class="mt-2 fs-5">Este cliente no tiene cuotas pendientes. Esta al dia!</p>
        </div>

        <template v-else>
          <!-- Filtros por mes y año -->
          <div class="card border-0 shadow-sm mb-3">
            <div class="card-body py-3">
              <div class="d-flex flex-wrap align-items-end gap-3">
                <div>
                  <label class="form-label small fw-semibold text-muted mb-1">Filtrar por año</label>
                  <select v-model="filtroAnio" class="form-select form-select-sm" style="min-width: 110px;">
                    <option value="">Todos</option>
                    <option v-for="a in aniosDisponibles" :key="a" :value="a">{{ a }}</option>
                  </select>
                </div>
                <div>
                  <label class="form-label small fw-semibold text-muted mb-1">Filtrar por mes</label>
                  <select v-model="filtroMes" class="form-select form-select-sm" style="min-width: 140px;">
                    <option value="">Todos</option>
                    <option v-for="m in mesesDisponibles" :key="m.valor" :value="m.valor">{{ m.nombre }}</option>
                  </select>
                </div>
                <button v-if="filtroAnio || filtroMes" @click="filtroAnio = ''; filtroMes = ''" class="btn btn-sm btn-outline-secondary">
                  <i class="bi bi-x-circle me-1"></i>Limpiar filtros
                </button>
                <div class="ms-auto">
                  <span class="text-muted small">{{ cuotasFiltradas.length }} cuota/s encontradas</span>
                </div>
              </div>
            </div>
          </div>
          <div class="card border-0 shadow-sm">
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover align-middle">
                  <thead class="table-light">
                    <tr>
                      <th style="width: 40px;">
                        <input
                          type="checkbox"
                          class="form-check-input"
                          :checked="todasSeleccionadas"
                          @change="toggleTodasCuotas"
                        />
                      </th>
                      <th>Venta</th>
                      <th>Cuota</th>
                      <th class="text-end">Monto</th>
                      <th>Fecha venta</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="cuota in cuotasFiltradas"
                      :key="cuota._id"
                      :class="{ 'table-primary': cuotasSeleccionadas.includes(cuota._id) }"
                      role="button"
                      @click="toggleCuotaSeleccionada(cuota._id)"
                    >
                      <td>
                        <input
                          type="checkbox"
                          class="form-check-input"
                          :checked="cuotasSeleccionadas.includes(cuota._id)"
                          @click.stop="toggleCuotaSeleccionada(cuota._id)"
                        />
                      </td>
                      <td>#{{ cuota.ventaId }}</td>
                      <td>{{ cuota.numeroCuota }}/{{ cuota.totalCuotas }}</td>
                      <td class="text-end fw-bold">${{ formatearMonto(cuota.monto) }}</td>
                      <td class="text-muted">{{ formatearFecha(cuota.fechaVenta) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Barra de accion para pagar seleccionadas -->
            <div v-if="cuotasSeleccionadas.length > 0" class="card-footer bg-light border-top">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
                <div>
                  <strong>{{ cuotasSeleccionadas.length }}</strong> cuota/s seleccionada/s
                  — Total: <strong class="text-success">${{ formatearMonto(montoSeleccionado) }}</strong>
                </div>
                <button @click="pagarSeleccionadas" class="btn btn-success btn-lg" :disabled="pagando">
                  <span v-if="pagando" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-cash-coin me-2"></i>
                  Registrar Pago
                </button>
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- Tab: Vehículos -->
      <div v-if="tabActiva === 'vehiculos'">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0"><i class="bi bi-truck me-2"></i>Vehículos del cliente</h5>
          <button @click="mostrarFormVehiculo = true" class="btn btn-sm btn-outline-success">
            <i class="bi bi-plus-lg me-1"></i>Agregar vehículo
          </button>
        </div>

        <div v-if="vehiculos.length === 0" class="text-center py-5 text-muted">
          <i class="bi bi-truck display-4"></i>
          <p class="mt-2">Este cliente no tiene vehículos registrados</p>
        </div>

        <div v-else class="row g-3">
          <div v-for="v in vehiculos" :key="v.id" class="col-12">
            <div class="card border-0 shadow-sm">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 class="fw-bold mb-1"><i class="bi bi-car-front me-2 text-tenant"></i>{{ v.patente }}</h6>
                    <p class="mb-1">{{ v.marca }} {{ v.modelo }} {{ v.anio || '' }}</p>
                    <small v-if="v.km" class="text-muted">{{ v.km.toLocaleString('es-AR') }} km</small>
                    <small v-if="v.notas" class="text-muted d-block">{{ v.notas }}</small>
                  </div>
                  <div class="d-flex gap-1 flex-wrap justify-content-end">
                    <button @click="verHistorialVehiculo(v.id)"
                      class="btn btn-sm"
                      :class="vehiculoExpandido === v.id ? 'btn-tenant' : 'btn-outline-tenant'">
                      <i class="bi bi-clock-history me-1"></i>Historial
                    </button>
                    <button @click="editarVehiculo(v)" class="btn btn-sm btn-outline-secondary" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button @click="eliminarVehiculoConfirm(v)" class="btn btn-sm btn-outline-danger" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Historial de servicios para este vehículo -->
              <div v-if="vehiculoExpandido === v.id" class="border-top">
                <div v-if="historialVehiculo[v.id]?.cargando" class="text-center py-3">
                  <div class="spinner-border spinner-border-sm spinner-tenant"></div>
                  <span class="ms-2 text-muted small">Cargando historial...</span>
                </div>
                <div v-else-if="!historialVehiculo[v.id]?.ventas?.length" class="text-center py-3 text-muted small">
                  <i class="bi bi-wrench me-1"></i>Sin servicios registrados para este vehículo
                </div>
                <div v-else class="card-body pt-2 pb-3">
                  <p class="text-muted small fw-semibold mb-2">
                    <i class="bi bi-clock-history me-1"></i>{{ historialVehiculo[v.id].ventas.length }} visita(s) registrada(s)
                  </p>
                  <div v-for="venta in historialVehiculo[v.id].ventas" :key="venta._id"
                    class="border rounded p-2 mb-2 small">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="text-muted">{{ formatearFecha(venta.fecha) }}</span>
                      <strong class="text-success">${{ formatearMonto(venta.total) }}</strong>
                    </div>
                    <!-- Servicios de mano de obra -->
                    <div v-for="item in venta.items.filter(i => i.esServicio)" :key="item._id"
                      class="d-flex justify-content-between text-warning">
                      <span><i class="bi bi-wrench me-1"></i>{{ item.descripcionServicio }}</span>
                      <span>${{ formatearMonto(item.subtotal) }}</span>
                    </div>
                    <!-- Repuestos -->
                    <div v-for="item in venta.items.filter(i => !i.esServicio)" :key="item._id"
                      class="d-flex justify-content-between text-muted">
                      <span><i class="bi bi-box-seam me-1"></i>{{ item.producto?.nombre || 'Repuesto' }} ×{{ item.cantidad }}</span>
                      <span>${{ formatearMonto(item.subtotal) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal agregar/editar vehículo -->
        <div v-if="mostrarFormVehiculo" class="modal-overlay-vehiculo">
          <div class="modal-box-vehiculo">
            <h6 class="fw-bold mb-3">
              <i class="bi bi-truck me-2"></i>{{ vehiculoEditando ? 'Editar' : 'Nuevo' }} Vehículo
            </h6>
            <div class="row g-2">
              <div class="col-6">
                <input v-model="formVehiculo.patente" class="form-control" placeholder="Patente" />
              </div>
              <div class="col-6">
                <input v-model="formVehiculo.marca" class="form-control" placeholder="Marca" />
              </div>
              <div class="col-6">
                <input v-model="formVehiculo.modelo" class="form-control" placeholder="Modelo" />
              </div>
              <div class="col-3">
                <input v-model.number="formVehiculo.anio" class="form-control" placeholder="Año" type="number" />
              </div>
              <div class="col-3">
                <input v-model.number="formVehiculo.km" class="form-control" placeholder="Km" type="number" />
              </div>
              <div class="col-12">
                <textarea v-model="formVehiculo.notas" class="form-control" placeholder="Notas (opcional)" rows="2"></textarea>
              </div>
            </div>
            <div class="d-flex justify-content-end gap-2 mt-3">
              <button @click="cerrarFormVehiculo" class="btn btn-sm btn-outline-secondary">Cancelar</button>
              <button @click="guardarVehiculo" class="btn btn-sm btn-tenant" :disabled="guardandoVehiculo">
                <span v-if="guardandoVehiculo" class="spinner-border spinner-border-sm me-1"></span>
                {{ vehiculoEditando ? 'Guardar' : 'Crear' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Toast de exito -->
      <div v-if="mostrarToast" class="toast-flotante">
        <i class="bi bi-check-circle me-2"></i>{{ mensajeToast }}
      </div>
    </template>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { obtenerClientePorId, obtenerResumenDeuda } from '@/services/clienteService';
import { pagarCuotas, pagarTodas } from '@/services/cuotaService';
import { obtenerVehiculos, crearVehiculo, actualizarVehiculo, eliminarVehiculo } from '@/services/vehiculoService';
import { obtenerVentasPorVehiculo } from '@/services/ventaService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'ClienteDetalleView',
  components: { appSpinner },

  setup() {
    const route = useRoute();
    const router = useRouter();

    const cliente = ref(null);
    const cargando = ref(false);
    const pagando = ref(false);
    const error = ref('');
    const tabActiva = ref('ventas');
    const cuotasSeleccionadas = ref([]);
    const mostrarToast = ref(false);
    const mensajeToast = ref('');
    const filtroAnio = ref('');
    const filtroMes = ref('');

    // Vehiculos
    const vehiculos = ref([]);
    const mostrarFormVehiculo = ref(false);
    const vehiculoEditando = ref(null);
    const guardandoVehiculo = ref(false);

    // Historial de servicios por vehículo
    const historialVehiculo  = ref({});   // { [vehiculoId]: { cargando, ventas } }
    const vehiculoExpandido  = ref(null); // id del vehiculo con historial visible
    const formVehiculo = ref({ patente: '', marca: '', modelo: '', anio: null, km: null, notas: '' });

    // Cargar datos
    const cargarCliente = async () => {
      cargando.value = true;
      error.value = '';
      try {
        const { data } = await obtenerClientePorId(route.params.id);
        cliente.value = data;
      } catch (err) {
        error.value = 'No se pudo cargar el cliente. Puede que haya sido eliminado.';
        console.error(err);
      } finally {
        cargando.value = false;
      }
    };

    // Computados
    const iniciales = computed(() => {
      if (!cliente.value) return '?';
      const n = cliente.value.nombre?.[0] || '';
      const a = cliente.value.apellido?.[0] || '';
      return (n + a).toUpperCase();
    });

    const cuotasPendientes = computed(() => {
      if (!cliente.value?.ventas) return [];
      const lista = [];
      cliente.value.ventas.forEach((v) => {
        (v.cuotas || []).forEach((c) => {
          if (!c.pagada) {
            lista.push({
              ...c,
              ventaId: v._id,
              totalCuotas: v.cantidadCuotas,
              fechaVenta: v.fecha,
            });
          }
        });
      });
      return lista.sort((a, b) => a.ventaId - b.ventaId || a.numeroCuota - b.numeroCuota);
    });

    const cuotasPendientesTotal = computed(() => cuotasPendientes.value.length);

    // Opciones de filtrado por año y mes
    const NOMBRES_MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

    const aniosDisponibles = computed(() => {
      const anios = new Set();
      cuotasPendientes.value.forEach(c => {
        if (c.fechaVenta) anios.add(new Date(c.fechaVenta).getFullYear());
      });
      return Array.from(anios).sort((a, b) => b - a);
    });

    const mesesDisponibles = computed(() => {
      const meses = new Set();
      cuotasPendientes.value
        .filter(c => !filtroAnio.value || new Date(c.fechaVenta).getFullYear() === Number(filtroAnio.value))
        .forEach(c => {
          if (c.fechaVenta) meses.add(new Date(c.fechaVenta).getMonth());
        });
      return Array.from(meses)
        .sort((a, b) => a - b)
        .map(m => ({ valor: m, nombre: NOMBRES_MESES[m] }));
    });

    const cuotasFiltradas = computed(() => {
      return cuotasPendientes.value.filter(c => {
        if (!c.fechaVenta) return true;
        const d = new Date(c.fechaVenta);
        if (filtroAnio.value && d.getFullYear() !== Number(filtroAnio.value)) return false;
        if (filtroMes.value !== '' && d.getMonth() !== Number(filtroMes.value)) return false;
        return true;
      });
    });

    const todasSeleccionadas = computed(() =>
      cuotasFiltradas.value.length > 0 &&
      cuotasFiltradas.value.every((c) => cuotasSeleccionadas.value.includes(c._id))
    );

    const montoSeleccionado = computed(() =>
      cuotasPendientes.value
        .filter((c) => cuotasSeleccionadas.value.includes(c._id))
        .reduce((sum, c) => sum + c.monto, 0)
    );

    // Acciones de cuotas
    const toggleCuotaSeleccionada = (id) => {
      const idx = cuotasSeleccionadas.value.indexOf(id);
      if (idx === -1) cuotasSeleccionadas.value.push(id);
      else cuotasSeleccionadas.value.splice(idx, 1);
    };

    const toggleTodasCuotas = () => {
      if (todasSeleccionadas.value) {
        // Deseleccionar solo las filtradas
        cuotasSeleccionadas.value = cuotasSeleccionadas.value.filter(
          id => !cuotasFiltradas.value.some(c => c._id === id)
        );
      } else {
        const ids = cuotasFiltradas.value.map((c) => c._id);
        const combined = new Set([...cuotasSeleccionadas.value, ...ids]);
        cuotasSeleccionadas.value = Array.from(combined);
      }
    };

    const pagarSeleccionadas = async () => {
      if (cuotasSeleccionadas.value.length === 0) return;
      pagando.value = true;
      try {
        await pagarCuotas(cuotasSeleccionadas.value);
        lanzarToast(`Se registraron ${cuotasSeleccionadas.value.length} pago/s correctamente`);
        cuotasSeleccionadas.value = [];
        await cargarCliente();
      } catch (err) {
        console.error('Error al pagar cuotas:', err);
        alert('Error al registrar los pagos. Intenta de nuevo.');
      } finally {
        pagando.value = false;
      }
    };

    const pagarTodasLasCuotas = async () => {
      if (!window.confirm(`Registrar pago total de $${formatearMonto(cliente.value.totalDeuda)}?`)) return;
      pagando.value = true;
      try {
        await pagarTodas(cliente.value._id);
        lanzarToast('Todas las cuotas fueron marcadas como pagadas');
        cuotasSeleccionadas.value = [];
        await cargarCliente();
      } catch (err) {
        console.error('Error:', err);
        alert('Error al procesar el pago total.');
      } finally {
        pagando.value = false;
      }
    };

    // WhatsApp — redireccion directa al chat
    const enviarResumenWhatsApp = async () => {
      try {
        const { data } = await obtenerResumenDeuda(cliente.value._id);
        if (data.totalDeuda === 0) {
          lanzarToast('Este cliente no tiene deuda pendiente');
          return;
        }
        // Limpiar telefono (dejar solo numeros)
        let telefono = (cliente.value.telefono || '').replace(/\D/g, '');
        // Si no empieza con codigo de pais, asumir Argentina (+54)
        if (!telefono.startsWith('54')) telefono = '54' + telefono;
        const url = `https://wa.me/${telefono}?text=${encodeURIComponent(data.mensaje)}`;
        window.open(url, '_blank');
      } catch (err) {
        console.error('Error:', err);
        alert('No se pudo generar el resumen de deuda.');
      }
    };

    // Helpers
    const ventaPagada = (venta) =>
      venta.cuotas && venta.cuotas.length > 0 && venta.cuotas.every((c) => c.pagada);

    const formatearFecha = (fecha) => {
      if (!fecha) return '';
      return new Date(fecha).toLocaleDateString('es-AR', {
        day: 'numeric', month: 'short', year: 'numeric',
      });
    };

    const formatearMonto = (monto) =>
      Number(monto || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const lanzarToast = (msg) => {
      mensajeToast.value = msg;
      mostrarToast.value = true;
      setTimeout(() => { mostrarToast.value = false; }, 3000);
    };

    // ── Vehículos ──
    const cargarVehiculos = async () => {
      try {
        const { data } = await obtenerVehiculos(route.params.id);
        vehiculos.value = data;
      } catch (e) {
        console.error('Error cargando vehículos:', e);
      }
    };

    const verHistorialVehiculo = async (vid) => {
      if (vehiculoExpandido.value === vid) {
        vehiculoExpandido.value = null;
        return;
      }
      vehiculoExpandido.value = vid;
      if (historialVehiculo.value[vid]) return; // ya cargado
      historialVehiculo.value[vid] = { cargando: true, ventas: [] };
      try {
        const { data } = await obtenerVentasPorVehiculo(vid);
        historialVehiculo.value[vid] = { cargando: false, ventas: data.ventas || [] };
      } catch (e) {
        historialVehiculo.value[vid] = { cargando: false, ventas: [] };
      }
    };

    const editarVehiculo = (v) => {
      vehiculoEditando.value = v;
      formVehiculo.value = { patente: v.patente, marca: v.marca, modelo: v.modelo, anio: v.anio, km: v.km, notas: v.notas || '' };
      mostrarFormVehiculo.value = true;
    };

    const cerrarFormVehiculo = () => {
      mostrarFormVehiculo.value = false;
      vehiculoEditando.value = null;
      formVehiculo.value = { patente: '', marca: '', modelo: '', anio: null, km: null, notas: '' };
    };

    const guardarVehiculo = async () => {
      guardandoVehiculo.value = true;
      try {
        if (vehiculoEditando.value) {
          await actualizarVehiculo(vehiculoEditando.value.id, formVehiculo.value);
          lanzarToast('Vehículo actualizado');
        } else {
          await crearVehiculo({ ...formVehiculo.value, clienteId: parseInt(route.params.id) });
          lanzarToast('Vehículo creado');
        }
        cerrarFormVehiculo();
        await cargarVehiculos();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al guardar vehículo');
      } finally {
        guardandoVehiculo.value = false;
      }
    };

    const eliminarVehiculoConfirm = async (v) => {
      if (!window.confirm(`Eliminar vehículo ${v.patente}?`)) return;
      try {
        await eliminarVehiculo(v.id);
        lanzarToast('Vehículo eliminado');
        await cargarVehiculos();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al eliminar');
      }
    };

    const volver = () => router.push({ name: 'clientes' });

    onMounted(cargarCliente);

    return {
      cliente, cargando, pagando, error,
      tabActiva, cuotasSeleccionadas,
      mostrarToast, mensajeToast,
      filtroAnio, filtroMes,
      iniciales, cuotasPendientes, cuotasPendientesTotal,
      aniosDisponibles, mesesDisponibles, cuotasFiltradas,
      todasSeleccionadas, montoSeleccionado,
      toggleCuotaSeleccionada, toggleTodasCuotas,
      pagarSeleccionadas, pagarTodasLasCuotas,
      enviarResumenWhatsApp, ventaPagada,
      formatearFecha, formatearMonto, volver,
      // Vehiculos
      vehiculos, mostrarFormVehiculo, vehiculoEditando,
      guardandoVehiculo, formVehiculo,
      historialVehiculo, vehiculoExpandido,
      cargarVehiculos, editarVehiculo, cerrarFormVehiculo,
      guardarVehiculo, eliminarVehiculoConfirm, verHistorialVehiculo,
    };
  },
};
</script>

<style scoped>
.avatar-lg {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.cuota-pendiente {
  cursor: pointer;
  transition: background-color 0.15s;
}
.cuota-pendiente:hover {
  background-color: #e8f5e9 !important;
}

.toast-flotante {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: #2e7d32;
  color: white;
  padding: 12px 24px;
  border-radius: 25px;
  font-weight: 500;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  z-index: 99999;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateX(-50%) translateY(20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

.modal-overlay-vehiculo {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}
.modal-box-vehiculo {
  background: white;
  padding: 24px;
  border-radius: 12px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}
</style>
