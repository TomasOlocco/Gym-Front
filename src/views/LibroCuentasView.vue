<template>
  <div class="container mt-4 pb-5" style="max-width: 1100px; margin: 0 auto; padding: 1rem;">

    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-journal-bookmark me-2"></i>Libro de Cuentas
        </h1>
        <small class="text-muted">Todos los ingresos y egresos consolidados</small>
      </div>
      <!-- Selector de período -->
      <div class="d-flex gap-2 flex-wrap align-items-center">
        <select v-model="periodoRapido" class="form-select form-select-sm" style="width: auto;" @change="aplicarPeriodoRapido">
          <option value="mes_actual">Este mes</option>
          <option value="mes_anterior">Mes anterior</option>
          <option value="ultimos_3">Últimos 3 meses</option>
          <option value="ultimos_6">Últimos 6 meses</option>
          <option value="personalizado">Personalizado</option>
        </select>
        <template v-if="periodoRapido === 'personalizado'">
          <input v-model="fechaDesde" type="date" class="form-control form-control-sm" style="width: 140px;" />
          <span class="text-muted">→</span>
          <input v-model="fechaHasta" type="date" class="form-control form-control-sm" style="width: 140px;" />
        </template>
        <button @click="cargar(1)" class="btn btn-tenant btn-sm">
          <i class="bi bi-search me-1"></i>Consultar
        </button>
        <button @click="abrirModalEgreso" class="btn btn-danger btn-sm">
          <i class="bi bi-plus-lg me-1"></i>Registrar egreso
        </button>
      </div>
    </div>

    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando libro...</appSpinner>

    <template v-else-if="data">

      <!-- Info explicativa -->
      <div class="alert alert-info border-0 py-2 px-3 mb-3 small">
        <i class="bi bi-info-circle-fill me-2"></i>
        <strong>¿Qué es el Libro de Cuentas?</strong>
        Consolida <em>todos</em> los movimientos de dinero: ventas cobradas al contado, cuotas cobradas de ventas en Cuenta Corriente, pagos de MercadoPago, cheques ingresados, pagos a proveedores, gastos fijos y sueldos.
        Es el equivalente al <em>libro mayor</em> contable del negocio.
        Los asientos <span class="badge bg-secondary ms-1" style="font-size:0.7rem;">proyectado</span> son estimaciones futuras y no representan dinero efectivo recibido aún.
      </div>

      <!-- Cards resumen -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 border-start border-success border-4">
            <div class="card-body py-3 text-center">
              <i class="bi bi-arrow-down-circle display-6 text-success"></i>
              <h4 class="fw-bold mt-2 mb-0 text-success">${{ fmt(data.resumen.totalIngresos) }}</h4>
              <small class="text-muted">Ingresos</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100 border-start border-danger border-4">
            <div class="card-body py-3 text-center">
              <i class="bi bi-arrow-up-circle display-6 text-danger"></i>
              <h4 class="fw-bold mt-2 mb-0 text-danger">${{ fmt(data.resumen.totalEgresos) }}</h4>
              <small class="text-muted">Egresos</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100" :class="data.resumen.saldo >= 0 ? 'border-start border-primary border-4' : 'border-start border-warning border-4'">
            <div class="card-body py-3 text-center">
              <i class="bi bi-wallet2 display-6" :class="data.resumen.saldo >= 0 ? 'text-primary' : 'text-warning'"></i>
              <h4 class="fw-bold mt-2 mb-0" :class="data.resumen.saldo >= 0 ? 'text-primary' : 'text-warning'">
                ${{ fmt(data.resumen.saldo) }}
              </h4>
              <small class="text-muted">Saldo del período</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body py-3 text-center">
              <i class="bi bi-list-ol display-6 text-tenant"></i>
              <h4 class="fw-bold mt-2 mb-0">{{ data.resumen.cantidadAsientos }}</h4>
              <small class="text-muted">Asientos</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Gráfico de barras mensual (si hay más de 1 mes) -->
      <div v-if="serieMensual.length > 1" class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold"><i class="bi bi-bar-chart me-2"></i>Evolución mensual</h5>
        </div>
        <div class="card-body px-4">
          <div class="chart-container">
            <div v-for="m in serieMensual" :key="m.mes" class="chart-col">
              <div class="bars-wrap">
                <div
                  class="bar bar-ingreso"
                  :style="{ height: pctAltura(m.ingresos) + '%' }"
                  :title="'Ingresos: $' + fmt(m.ingresos)"
                ></div>
                <div
                  class="bar bar-egreso"
                  :style="{ height: pctAltura(m.egresos) + '%' }"
                  :title="'Egresos: $' + fmt(m.egresos)"
                ></div>
              </div>
              <div class="chart-label">{{ m.mes.slice(5) }}/{{ m.mes.slice(2, 4) }}</div>
            </div>
          </div>
          <div class="d-flex gap-3 justify-content-center mt-2">
            <span><span class="badge bg-success me-1">&nbsp;</span>Ingresos</span>
            <span><span class="badge bg-danger me-1">&nbsp;</span>Egresos</span>
          </div>
        </div>
      </div>

      <!-- Desglose por categoría -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-pie-chart me-2"></i>Desglose por categoría</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-sm table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Categoría</th>
                  <th class="text-center">Tipo</th>
                  <th class="text-center">Asientos</th>
                  <th class="text-end">Total</th>
                  <th style="width: 180px;">% del tipo</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="[cat, info] in categoriasSorted" :key="cat" @click="filtrarCategoria(cat)" style="cursor:pointer;">
                  <td>
                    <i :class="iconoCategoria(cat)" class="me-2"></i>
                    <span :class="filtroCategoria === cat ? 'fw-bold text-tenant' : ''">{{ labelCategoria(cat) }}</span>
                  </td>
                  <td class="text-center">
                    <span class="badge" :class="info.tipo === 'ingreso' ? 'bg-success' : 'bg-danger'">
                      {{ info.tipo === 'ingreso' ? 'Ingreso' : 'Egreso' }}
                    </span>
                  </td>
                  <td class="text-center text-muted">{{ info.cantidad }}</td>
                  <td class="text-end fw-bold" :class="info.tipo === 'ingreso' ? 'text-success' : 'text-danger'">
                    ${{ fmt(info.total) }}
                  </td>
                  <td>
                    <div class="progress" style="height: 6px;">
                      <div
                        class="progress-bar"
                        :class="info.tipo === 'ingreso' ? 'bg-success' : 'bg-danger'"
                        :style="{ width: pctCategoria(info) + '%' }"
                      ></div>
                    </div>
                    <small class="text-muted">{{ pctCategoria(info).toFixed(1) }}%</small>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Tabla de asientos -->
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2">
          <h5 class="mb-0 fw-bold"><i class="bi bi-receipt me-2"></i>Asientos</h5>
          <div class="d-flex gap-2 flex-wrap">
            <!-- Filtro tipo -->
            <div class="btn-group btn-group-sm">
              <button :class="filtroTipo === '' ? 'btn btn-tenant' : 'btn btn-outline-secondary'" @click="filtroTipo = ''">Todos</button>
              <button :class="filtroTipo === 'ingreso' ? 'btn btn-success' : 'btn btn-outline-secondary'" @click="filtroTipo = 'ingreso'">
                <i class="bi bi-arrow-down-circle me-1"></i>Ingresos
              </button>
              <button :class="filtroTipo === 'egreso' ? 'btn btn-danger' : 'btn btn-outline-secondary'" @click="filtroTipo = 'egreso'">
                <i class="bi bi-arrow-up-circle me-1"></i>Egresos
              </button>
            </div>
            <!-- Limpiar filtro de categoría -->
            <button v-if="filtroCategoria" @click="filtroCategoria = ''" class="btn btn-sm btn-outline-warning">
              <i class="bi bi-x me-1"></i>{{ labelCategoria(filtroCategoria) }}
            </button>
            <!-- Proyectados toggle -->
            <div class="form-check form-switch mb-0 align-self-center">
              <input v-model="mostrarProyectados" class="form-check-input" type="checkbox" id="sw-proy" />
              <label class="form-check-label small" for="sw-proy">Ver proyectados</label>
            </div>
          </div>
        </div>

        <div v-if="asientosFiltrados.length === 0" class="card-body text-center text-muted py-5">
          <i class="bi bi-journal display-3 d-block mb-2"></i>Sin asientos para los filtros seleccionados
        </div>
        <div v-else class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 110px;">Fecha</th>
                  <th>Concepto</th>
                  <th class="text-center" style="width: 120px;">Categoría</th>
                  <th class="text-center" style="width: 80px;">Tipo</th>
                  <th class="text-end" style="width: 120px;">Monto</th>
                  <th style="width: 40px;"></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="a in asientosFiltrados"
                  :key="a.id"
                  :class="{ 'opacity-50': a.proyectado }"
                >
                  <td class="text-muted small">
                    {{ formatFecha(a.fecha) }}
                    <span v-if="a.proyectado" class="badge bg-light text-muted d-block" style="font-size: 0.65rem;">proy.</span>
                  </td>
                  <td>
                    <span class="fw-semibold">{{ a.concepto }}</span>
                    <small v-if="a.referencia" class="text-muted d-block">{{ formatReferencia(a.referencia) }}</small>
                  </td>
                  <td class="text-center">
                    <span class="badge bg-light text-dark border" style="font-size: 0.7rem;">
                      <i :class="iconoCategoria(a.categoria)" class="me-1"></i>{{ labelCategoria(a.categoria) }}
                    </span>
                  </td>
                  <td class="text-center">
                    <span class="badge" :class="a.tipo === 'ingreso' ? 'bg-success' : 'bg-danger'">
                      {{ a.tipo === 'ingreso' ? '↓' : '↑' }}
                    </span>
                  </td>
                  <td class="text-end fw-bold" :class="a.tipo === 'ingreso' ? 'text-success' : 'text-danger'">
                    {{ a.tipo === 'ingreso' ? '+' : '-' }}${{ fmt(a.monto) }}
                  </td>
                  <td class="text-center">
                    <button
                      v-if="a.id && String(a.id).startsWith('egreso-real-')"
                      @click.stop="eliminarAsiento(a)"
                      class="btn btn-sm btn-outline-danger py-0 px-1"
                      title="Eliminar egreso"
                    ><i class="bi bi-trash"></i></button>
                  </td>
                </tr>
              </tbody>
              <tfoot class="table-light fw-bold">
                <tr>
                  <td colspan="5" class="text-end">Total visible:</td>
                  <td class="text-end" :class="totalFiltrado >= 0 ? 'text-success' : 'text-danger'">
                    ${{ fmt(Math.abs(totalFiltrado)) }}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div v-if="paginacion.pages > 1" class="d-flex justify-content-between align-items-center mt-3">
        <small class="text-muted">{{ paginacion.total }} asientos totales</small>
        <div class="d-flex gap-2 align-items-center">
          <button class="btn btn-sm btn-outline-secondary" :disabled="currentPage <= 1" @click="cargar(currentPage - 1)">
            <i class="bi bi-chevron-left"></i>
          </button>
          <span class="text-muted small">Pág. {{ currentPage }} / {{ paginacion.pages }}</span>
          <button class="btn btn-sm btn-outline-secondary" :disabled="currentPage >= paginacion.pages" @click="cargar(currentPage + 1)">
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

    </template>

    <!-- Estado vacío inicial -->
    <div v-else-if="!cargando" class="text-center text-muted py-5">
      <i class="bi bi-journal-bookmark display-3 d-block mb-2"></i>
      Seleccioná un período y presioná <strong>Consultar</strong>
    </div>

  </div>

  <!-- ═══════════════════════════════════════ -->
  <!-- MODAL: Registrar egreso real -->
  <!-- ═══════════════════════════════════════ -->
  <teleport to="body">
    <div v-if="mostrarModalEgreso" class="modal-overlay-lc" @click.self="mostrarModalEgreso = false">
      <div class="modal-lc shadow-lg">
        <div class="modal-header-lc bg-danger text-white px-4 py-3">
          <h5 class="mb-0 fw-bold"><i class="bi bi-arrow-up-circle me-2"></i>Registrar egreso real</h5>
          <button @click="mostrarModalEgreso = false" class="btn btn-sm btn-outline-light"><i class="bi bi-x-lg"></i></button>
        </div>
        <div class="p-4">
          <div class="mb-3">
            <label class="form-label fw-semibold">Concepto <span class="text-danger">*</span></label>
            <input v-model="formEgreso.concepto" type="text" class="form-control" placeholder="Ej: Alquiler enero, Sueldo Juan..." />
          </div>
          <div class="row g-2 mb-3">
            <div class="col-6">
              <label class="form-label fw-semibold">Monto <span class="text-danger">*</span></label>
              <input v-model.number="formEgreso.monto" type="number" step="0.01" min="0.01" class="form-control" />
            </div>
            <div class="col-6">
              <label class="form-label fw-semibold">Fecha</label>
              <input v-model="formEgreso.fecha" type="date" class="form-control" />
            </div>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-6">
              <label class="form-label fw-semibold">Categoría</label>
              <select v-model="formEgreso.categoria" class="form-select">
                <option value="gasto_fijo">Gasto fijo</option>
                <option value="sueldo">Sueldo</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div class="col-6">
              <label class="form-label fw-semibold">Método de pago</label>
              <select v-model="formEgreso.metodo" class="form-select">
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="cheque">Cheque</option>
                <option value="otro">Otro</option>
              </select>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">Referencia</label>
            <input v-model="formEgreso.referencia" type="text" class="form-control" placeholder="Nro de transferencia, cheque, etc." />
          </div>
          <div class="mb-0">
            <label class="form-label fw-semibold">Notas</label>
            <textarea v-model="formEgreso.notas" class="form-control" rows="2" placeholder="Observaciones adicionales"></textarea>
          </div>
        </div>
        <div class="px-4 py-3 border-top d-flex justify-content-end gap-2">
          <button @click="mostrarModalEgreso = false" class="btn btn-outline-secondary">Cancelar</button>
          <button @click="confirmarEgreso" class="btn btn-danger" :disabled="guardandoEgreso || !formEgreso.concepto || !formEgreso.monto">
            <span v-if="guardandoEgreso" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-check2 me-1"></i>Guardar egreso
          </button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { obtenerLibroCuentas, obtenerResumenMensual, crearEgresoReal, eliminarEgresoReal } from '@/services/libroCuentasService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'LibroCuentasView',
  components: { appSpinner },

  setup() {
    const cargando = ref(false);
    const data = ref(null);
    const serieMensual = ref([]);
    const paginacion = ref({ total: 0, page: 1, pages: 1, limit: 100 });
    const currentPage = ref(1);

    // ── Modal egreso real ──
    const mostrarModalEgreso = ref(false);
    const guardandoEgreso = ref(false);
    const formEgreso = ref({ concepto: '', monto: null, categoria: 'gasto_fijo', metodo: 'efectivo', fecha: '', referencia: '', notas: '' });
    const gastosFijosLista = ref([]);

    // ── Período ──
    const periodoRapido = ref('mes_actual');
    const fechaDesde = ref('');
    const fechaHasta = ref('');

    function aplicarPeriodoRapido() {
      const hoy = new Date();
      if (periodoRapido.value === 'mes_actual') {
        fechaDesde.value = toDateInput(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
        fechaHasta.value = toDateInput(hoy);
      } else if (periodoRapido.value === 'mes_anterior') {
        const p = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
        const u = new Date(hoy.getFullYear(), hoy.getMonth(), 0);
        fechaDesde.value = toDateInput(p);
        fechaHasta.value = toDateInput(u);
      } else if (periodoRapido.value === 'ultimos_3') {
        fechaDesde.value = toDateInput(new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1));
        fechaHasta.value = toDateInput(hoy);
      } else if (periodoRapido.value === 'ultimos_6') {
        fechaDesde.value = toDateInput(new Date(hoy.getFullYear(), hoy.getMonth() - 5, 1));
        fechaHasta.value = toDateInput(hoy);
      }
    }

    // ── Filtros de tabla ──
    const filtroTipo = ref('');
    const filtroCategoria = ref('');
    const mostrarProyectados = ref(true);

    // Los filtros se aplican client-side sobre la página actual
    const asientosFiltrados = computed(() => {
      if (!data.value) return [];
      return data.value.asientos.filter(a => {
        if (filtroTipo.value && a.tipo !== filtroTipo.value) return false;
        if (filtroCategoria.value && a.categoria !== filtroCategoria.value) return false;
        if (!mostrarProyectados.value && a.proyectado) return false;
        return true;
      });
    });

    const totalFiltrado = computed(() =>
      asientosFiltrados.value.reduce((s, a) => {
        return s + (a.tipo === 'ingreso' ? a.monto : -a.monto);
      }, 0)
    );

    const categoriasSorted = computed(() => {
      if (!data.value) return [];
      return Object.entries(data.value.resumen.porCategoria).sort((a, b) => b[1].total - a[1].total);
    });

    // ── Helpers de gráfico ──
    const maxSerie = computed(() => {
      if (!serieMensual.value.length) return 1;
      return Math.max(...serieMensual.value.map(m => Math.max(m.ingresos, m.egresos)), 1);
    });
    const pctAltura = (v) => Math.max(2, Math.round((v / maxSerie.value) * 100));

    const pctCategoria = (info) => {
      if (!data.value) return 0;
      const base = info.tipo === 'ingreso' ? data.value.resumen.totalIngresos : data.value.resumen.totalEgresos;
      if (base === 0) return 0;
      return Math.min(100, (info.total / base) * 100);
    };

    // ── Carga ──
    async function cargar(page = currentPage.value) {
      currentPage.value = page;
      cargando.value = true;
      try {
        const params = { page, limit: 100 };
        if (fechaDesde.value) params.fechaDesde = fechaDesde.value;
        if (fechaHasta.value) params.fechaHasta = fechaHasta.value;

        const [resLibro, resMensual] = await Promise.all([
          obtenerLibroCuentas(params),
          obtenerResumenMensual(6),
        ]);
        data.value = resLibro.data;
        paginacion.value = resLibro.data.paginacion || { total: 0, page: 1, pages: 1, limit: 100 };
        serieMensual.value = resMensual.data.serie;
      } catch (e) {
        console.error(e);
      } finally {
        cargando.value = false;
      }
    }

    function filtrarCategoria(cat) {
      filtroCategoria.value = filtroCategoria.value === cat ? '' : cat;
    }

    // ── Egreso Real ──
    async function abrirModalEgreso() {
      const hoy = new Date().toISOString().slice(0, 10);
      formEgreso.value = { concepto: '', monto: null, categoria: 'gasto_fijo', metodo: 'efectivo', fecha: hoy, referencia: '', notas: '' };
      mostrarModalEgreso.value = true;
    }

    async function confirmarEgreso() {
      guardandoEgreso.value = true;
      try {
        await crearEgresoReal(formEgreso.value);
        mostrarModalEgreso.value = false;
        await cargar(1);
      } catch (e) {
        alert(e.response?.data?.error || 'Error al registrar egreso');
      } finally {
        guardandoEgreso.value = false;
      }
    }

    async function eliminarAsiento(asiento) {
      // Solo se pueden eliminar egresos reales (id que empieza con 'egreso-real-')
      if (!asiento.id || !String(asiento.id).startsWith('egreso-real-')) {
        alert('Solo se pueden eliminar egresos registrados manualmente.');
        return;
      }
      if (!confirm(`¿Eliminar el egreso "${asiento.concepto}"?`)) return;
      const realId = parseInt(String(asiento.id).replace('egreso-real-', ''));
      try {
        await eliminarEgresoReal(realId);
        await cargar(currentPage.value);
      } catch (e) {
        alert(e.response?.data?.error || 'Error al eliminar egreso');
      }
    }

    // ── Labels / icons ──
    const CATEGORIAS = {
      venta:          { label: 'Venta', icon: 'bi bi-cart3' },
      cuota_cc:       { label: 'Cuota CC', icon: 'bi bi-person-lines-fill' },
      mercadopago:    { label: 'MercadoPago', icon: 'bi bi-credit-card' },
      cheque:         { label: 'Cheque', icon: 'bi bi-file-earmark-check' },
      pago_proveedor: { label: 'Proveedor', icon: 'bi bi-truck' },
      gasto_fijo:     { label: 'Gasto fijo', icon: 'bi bi-receipt' },
      sueldo:         { label: 'Sueldo', icon: 'bi bi-person-badge' },
    };
    const labelCategoria = (c) => CATEGORIAS[c]?.label || c;
    const iconoCategoria = (c) => CATEGORIAS[c]?.icon || 'bi bi-dot';

    const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const formatFecha = (f) => f ? new Date(f).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
    const toDateInput = (d) => d.toISOString().slice(0, 10);
    const REFERENCIAS_LABEL = {
      cuenta_corriente: 'Cuenta Corriente',
      mercadopago: 'MercadoPago',
      efectivo: 'Efectivo',
      tarjeta: 'Tarjeta',
    };
    const formatReferencia = (r) => REFERENCIAS_LABEL[r] || (r || '');

    onMounted(() => {
      aplicarPeriodoRapido();
      cargar(1);
    });

    return {
      cargando, data, serieMensual, paginacion, currentPage,
      mostrarModalEgreso, guardandoEgreso, formEgreso, gastosFijosLista,
      periodoRapido, fechaDesde, fechaHasta, aplicarPeriodoRapido,
      filtroTipo, filtroCategoria, mostrarProyectados,
      asientosFiltrados, totalFiltrado, categoriasSorted,
      pctAltura, pctCategoria,
      cargar, filtrarCategoria,
      abrirModalEgreso, confirmarEgreso, eliminarAsiento,
      labelCategoria, iconoCategoria, fmt, formatFecha, formatReferencia,
    };
  },
};
</script>

<style scoped>
.chart-container {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: 6px;
  height: 140px;
  padding-bottom: 4px;
}

.chart-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.bars-wrap {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 110px;
  width: 100%;
  justify-content: center;
}

.bar {
  flex: 1;
  min-height: 2px;
  border-radius: 3px 3px 0 0;
  transition: height 0.3s ease;
}

.bar-ingreso { background-color: #198754; }
.bar-egreso  { background-color: #dc3545; }

.chart-label {
  font-size: 0.65rem;
  color: #6c757d;
  text-align: center;
}

.modal-overlay-lc {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}

.modal-lc {
  background: white;
  border-radius: 12px;
  width: 95%;
  max-width: 540px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.modal-header-lc {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 12px 12px 0 0;
}
</style>
