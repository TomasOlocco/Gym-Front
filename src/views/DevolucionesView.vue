<template>
  <div class="container mt-4 pb-5">

    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-arrow-return-left me-2"></i>Devoluciones y Cambios</h1>
        <small class="text-muted">Cambio de talle, color o prenda — devolución de dinero</small>
      </div>
      <button class="btn btn-tenant-primary shadow-sm" @click="abrirWizard">
        <i class="bi bi-plus-lg me-1"></i>Nueva devolución
      </button>
    </div>

    <!-- Tarjetas resumen -->
    <div class="row g-3 mb-4" v-if="stats">
      <div class="col-6 col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body text-center">
            <div class="fs-3 fw-bold text-primary">{{ stats.totalDevoluciones }}</div>
            <div class="small text-muted">Total devoluciones</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body text-center">
            <div class="fs-3 fw-bold text-danger">${{ formatMonto(stats.montoTotalDevuelto) }}</div>
            <div class="small text-muted">Devuelto al cliente</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body text-center">
            <div class="fs-3 fw-bold text-success">${{ formatMonto(stats.montoTotalCobrado) }}</div>
            <div class="small text-muted">Cobrado en cambios</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-md-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body text-center">
            <div class="fs-3 fw-bold" :class="stats.impactoNeto >= 0 ? 'text-success' : 'text-danger'">
              ${{ formatMonto(Math.abs(stats.impactoNeto)) }}
            </div>
            <div class="small text-muted">
              Impacto neto <span :class="stats.impactoNeto >= 0 ? 'text-success' : 'text-danger'">({{ stats.impactoNeto >= 0 ? '+' : '-' }})</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filtros historial -->
    <div class="card border-0 shadow-sm mb-3">
      <div class="card-body py-2">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-auto">
            <input type="date" class="form-control form-control-sm" v-model="filtroDesde" @change="() => cargarHistorial()" />
          </div>
          <div class="col-12 col-md-auto">
            <input type="date" class="form-control form-control-sm" v-model="filtroHasta" @change="() => cargarHistorial()" />
          </div>
          <div class="col-12 col-md-auto">
            <select class="form-select form-select-sm" v-model="filtroTipo" @change="() => cargarHistorial()">
              <option value="">Todos los tipos</option>
              <option value="devolucion_dinero">Devolución de dinero</option>
              <option value="cambio_mismo_precio">Cambio mismo precio</option>
              <option value="cambio_mas_caro">Cambio (paga diferencia)</option>
              <option value="cambio_mas_barato">Cambio (recibe diferencia)</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla historial -->
    <div class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div v-if="cargando" class="text-center py-5">
          <div class="spinner-border spinner-tenant"></div>
        </div>
        <div v-else-if="!historial.length" class="text-center py-5 text-muted">
          <i class="bi bi-inbox fs-2 d-block mb-2"></i>No hay devoluciones registradas
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>#</th>
                <th>Fecha</th>
                <th>Venta origen</th>
                <th>Tipo</th>
                <th>Prendas devueltas</th>
                <th>Prendas nuevas</th>
                <th class="text-end">Devuelto</th>
                <th class="text-end">Cobrado</th>
                <th>Nota</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="dev in historial" :key="dev._id">
                <td><small class="text-muted">#{{ dev._id }}</small></td>
                <td><small>{{ formatFecha(dev.fecha) }}</small></td>
                <td>
                  <small class="text-primary">Venta #{{ dev.ventaOrigenId }}</small>
                </td>
                <td>
                  <span class="badge" :class="badgeResolucion(dev.tipoResolucion)">
                    {{ labelResolucion(dev.tipoResolucion) }}
                  </span>
                </td>
                <td>
                  <div v-for="item in dev.items.filter(i => i.rol === 'devuelto')" :key="item._id">
                    <small>
                      {{ item.producto?.nombre || '—' }}
                      <span v-if="item.variante" class="text-muted"> ({{ item.variante.talle }}/{{ item.variante.color }})</span>
                      × {{ item.cantidad }}
                    </small>
                  </div>
                </td>
                <td>
                  <div v-for="item in dev.items.filter(i => i.rol === 'nuevo')" :key="item._id">
                    <small>
                      {{ item.producto?.nombre || '—' }}
                      <span v-if="item.variante" class="text-muted"> ({{ item.variante.talle }}/{{ item.variante.color }})</span>
                      × {{ item.cantidad }}
                    </small>
                  </div>
                  <small v-if="!dev.items.filter(i => i.rol === 'nuevo').length" class="text-muted">—</small>
                </td>
                <td class="text-end text-danger fw-bold">
                  <span v-if="dev.montoDevuelto > 0">${{ formatMonto(dev.montoDevuelto) }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td class="text-end text-success fw-bold">
                  <span v-if="dev.montoCobrado > 0">${{ formatMonto(dev.montoCobrado) }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td><small class="text-muted">{{ dev.motivoNota || '—' }}</small></td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- Paginación -->
        <div v-if="totalPaginas > 1" class="d-flex justify-content-center gap-2 py-3">
          <button class="btn btn-sm btn-outline-secondary" :disabled="paginaActual === 1" @click="irPagina(paginaActual - 1)">
            <i class="bi bi-chevron-left"></i>
          </button>
          <span class="align-self-center small">{{ paginaActual }} / {{ totalPaginas }}</span>
          <button class="btn btn-sm btn-outline-secondary" :disabled="paginaActual === totalPaginas" @click="irPagina(paginaActual + 1)">
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════
         WIZARD MODAL — 3 pasos
         ═══════════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div v-if="wizardAbierto" class="modal fade show d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">

            <!-- Header con steps -->
            <div class="modal-header flex-column gap-2 pb-2">
              <div class="d-flex w-100 justify-content-between align-items-start">
                <h5 class="modal-title mb-0">
                  <i class="bi bi-arrow-return-left me-2 text-primary"></i>
                  {{ paso === 1 ? 'Prenda devuelta por el cliente' : paso === 2 ? 'Resolución y prenda nueva (si aplica)' : 'Confirmar operación' }}
                </h5>
                <button type="button" class="btn-close" @click="cerrarWizard"></button>
              </div>
              <!-- Stepper visual -->
              <div class="d-flex gap-0 w-100">
                <div v-for="n in 3" :key="n" class="flex-fill" style="height:4px; border-radius:2px; margin: 0 2px;"
                  :style="{ background: n <= paso ? 'var(--bs-primary)' : '#dee2e6' }"></div>
              </div>
            </div>

            <div class="modal-body">

              <!-- ─── PASO 1: Prenda devuelta ─── -->
              <div v-if="paso === 1">
                <p class="text-muted small mb-3">
                  Buscá por nombre o escaneá el código de barras de la prenda que el cliente devuelve.
                  Si tiene variantes (talle/color), te va a aparecer para seleccionarla.
                </p>

                <!-- Buscador por nombre -->
                <div class="input-group mb-2">
                  <span class="input-group-text"><i class="bi bi-search"></i></span>
                  <input
                    type="text"
                    class="form-control form-control-lg"
                    placeholder="Nombre del producto o prenda..."
                    v-model="busquedaDevuelto"
                    @input="buscarProductoDevuelto"
                    autocomplete="off"
                  />
                  <button v-if="busquedaDevuelto" class="btn btn-outline-secondary" @click="busquedaDevuelto=''; resultadosDevuelto=[]">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>

                <!-- Scanner código de barras -->
                <BarcodeScanner
                  btn-text="📷 Escanear código de barras"
                  btn-class="btn-outline-primary w-100 py-2 fw-semibold mb-3"
                  :lookupFn="scannerLookupFn"
                  @detected="onBarcodeDevuelto"
                />

                <!-- Resultados de búsqueda -->
                <div v-if="resultadosDevuelto.length" class="list-group mb-3" style="max-height:200px;overflow-y:auto">
                  <button
                    v-for="prod in resultadosDevuelto"
                    :key="prod._id"
                    type="button"
                    class="list-group-item list-group-item-action py-2"
                    @click="seleccionarProductoDevuelto(prod)"
                  >
                    <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                      <div class="flex-grow-1" style="min-width:0">
                        <strong class="d-block text-truncate">{{ prod.nombre }}</strong>
                        <small class="text-muted">{{ prod.descripcion || '' }}</small>
                      </div>
                      <div class="d-flex gap-1 flex-shrink-0 flex-wrap">
                        <span class="badge bg-secondary">Stock: {{ prod.stock }}</span>
                        <span class="badge bg-primary">${{ prod.precio }}</span>
                        <span v-if="prod.variantes?.length" class="badge bg-info text-dark">{{ prod.variantes.length }} var.</span>
                      </div>
                    </div>
                  </button>
                </div>

                <!-- Selector de variante para el item devuelto -->
                <div v-if="productoDevueltoModal" class="card border-danger mb-3">
                  <div class="card-header bg-danger bg-opacity-10 py-2 d-flex justify-content-between align-items-center">
                    <strong class="small">{{ productoDevueltoModal.nombre }} — seleccioná talle/color devuelto</strong>
                    <button class="btn btn-sm btn-link text-muted p-0" @click="productoDevueltoModal=null">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                  <div class="card-body py-2">
                    <div class="d-flex flex-wrap gap-2">
                      <button
                        v-for="v in productoDevueltoModal.variantes"
                        :key="v.id || v._id"
                        class="btn btn-sm btn-outline-danger"
                        @click="agregarItemDevuelto(productoDevueltoModal, v)"
                      >
                        {{ v.talle }} / {{ v.color }}
                        <small class="ms-1 text-muted">(stock: {{ v.stock }})</small>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Lista de prendas a devolver -->
                <div v-if="itemsDevueltos.length" class="mt-2">
                  <h6 class="fw-semibold mb-2 text-danger">
                    <i class="bi bi-arrow-down-circle-fill me-1"></i>Prendas que el cliente devuelve
                  </h6>
                  <div class="table-responsive">
                    <table class="table table-sm align-middle mb-0">
                      <thead class="table-light">
                        <tr>
                          <th>Prenda</th>
                          <th>Talle/Color</th>
                          <th style="width:80px">Cant.</th>
                          <th style="width:130px">Precio unit.</th>
                          <th style="width:36px"></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(item, idx) in itemsDevueltos" :key="idx">
                          <td><small class="fw-semibold">{{ item.nombre }}</small></td>
                          <td>
                            <span v-if="item.talle" class="badge bg-danger bg-opacity-75">{{ item.talle }}/{{ item.color }}</span>
                            <span v-else class="text-muted small">—</span>
                          </td>
                          <td>
                            <input type="number" class="form-control form-control-sm text-center"
                              v-model.number="item.cantidad" min="1" />
                          </td>
                          <td>
                            <div class="input-group input-group-sm">
                              <span class="input-group-text">$</span>
                              <input type="number" class="form-control" v-model.number="item.precioUnitario" min="0" step="0.01" />
                            </div>
                          </td>
                          <td>
                            <button class="btn btn-sm btn-link text-danger p-0" @click="quitarItemDevuelto(idx)">
                              <i class="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <!-- Estado vacío -->
                <div v-else class="text-center text-muted py-4 bg-light rounded">
                  <i class="bi bi-arrow-return-left fs-2 d-block mb-2 text-danger opacity-50"></i>
                  <small>Buscá o escaneá la prenda que el cliente trae de vuelta</small>
                </div>
              </div>

              <!-- ─── PASO 2: Resolución + prenda nueva ─── -->
              <div v-if="paso === 2">

                <!-- Tipo de resolución -->
                <div class="mb-4">
                  <h6 class="fw-bold mb-2"><i class="bi bi-arrow-repeat text-primary me-1"></i>¿Qué se resuelve?</h6>
                  <div class="row g-2">
                    <div class="col-12 col-sm-6" v-for="op in opcionesResolucion" :key="op.value">
                      <label class="card h-100 border"
                        :class="tipoResolucion === op.value ? 'border-primary bg-primary bg-opacity-10' : ''"
                        style="cursor:pointer">
                        <div class="card-body py-2 px-3">
                          <div class="form-check">
                            <input class="form-check-input" type="radio" :value="op.value" v-model="tipoResolucion" />
                            <label class="form-check-label fw-bold">{{ op.label }}</label>
                          </div>
                          <p class="mb-0 small text-muted">{{ op.desc }}</p>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Items nuevos (solo en cambio) -->
                <div v-if="esCambio" class="mb-3">
                  <h6 class="fw-bold mb-2">
                    <i class="bi bi-arrow-up-circle-fill text-success me-1"></i>Prenda que el cliente se lleva
                  </h6>
                  <p class="small text-muted mb-2">Buscá o escaneá la prenda que el local le entrega al cliente.</p>

                  <!-- Buscador prenda nueva -->
                  <div class="input-group mb-2">
                    <span class="input-group-text"><i class="bi bi-search"></i></span>
                    <input type="text" class="form-control form-control-lg" placeholder="Buscar producto o prenda nueva..."
                      v-model="busquedaNuevo" @input="buscarProductoNuevo" autocomplete="off" />
                    <button v-if="busquedaNuevo" class="btn btn-outline-secondary" @click="busquedaNuevo=''; resultadosNuevo=[]">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>

                  <!-- Scanner prenda nueva -->
                  <BarcodeScanner
                    btn-text="📷 Escanear prenda nueva"
                    btn-class="btn-outline-success w-100 py-2 fw-semibold mb-2"
                    :lookupFn="scannerLookupFn"
                    @detected="onBarcodeNuevo"
                  />

                  <!-- Resultados búsqueda nueva -->
                  <div v-if="resultadosNuevo.length" class="list-group mb-2" style="max-height:180px;overflow-y:auto">
                    <button v-for="prod in resultadosNuevo" :key="prod._id"
                      type="button" class="list-group-item list-group-item-action py-1 px-2"
                      @click="seleccionarProductoNuevo(prod)">
                      <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                        <small class="flex-grow-1" style="min-width:0">
                          <strong class="d-block text-truncate">{{ prod.nombre }}</strong>
                          <span v-if="prod.variantes?.length" class="text-muted">({{ prod.variantes.length }} var.)</span>
                        </small>
                        <span class="badge bg-primary flex-shrink-0">${{ prod.precio }}</span>
                      </div>
                    </button>
                  </div>

                  <!-- Selector variante prenda nueva -->
                  <div v-if="productoNuevoModal" class="card border-success mb-2">
                    <div class="card-header bg-success bg-opacity-10 py-2 d-flex justify-content-between align-items-center">
                      <small class="fw-bold">{{ productoNuevoModal.nombre }} — elegí talle/color</small>
                      <button class="btn btn-sm btn-link text-muted p-0" @click="productoNuevoModal=null">
                        <i class="bi bi-x-lg"></i>
                      </button>
                    </div>
                    <div class="card-body py-2">
                      <div class="d-flex flex-wrap gap-2">
                        <button v-for="v in productoNuevoModal.variantes" :key="v.id || v._id"
                          class="btn btn-sm"
                          :class="v.stock > 0 ? 'btn-outline-success' : 'btn-outline-secondary'"
                          :disabled="v.stock <= 0"
                          @click="agregarItemNuevo(productoNuevoModal, v)">
                          {{ v.talle }} / {{ v.color }}
                          <small class="ms-1">({{ v.stock }})</small>
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Lista de items nuevos elegidos -->
                  <div v-if="itemsNuevos.length" class="table-responsive">
                    <table class="table table-sm align-middle">
                      <thead class="table-light">
                        <tr><th>Prenda</th><th>Variante</th><th style="width:80px">Cant.</th><th>Precio</th><th style="width:36px"></th></tr>
                      </thead>
                      <tbody>
                        <tr v-for="(item, idx) in itemsNuevos" :key="idx">
                          <td><small class="fw-semibold">{{ item.nombre }}</small></td>
                          <td><span class="badge bg-success">{{ item.talle }}/{{ item.color }}</span></td>
                          <td>
                            <input type="number" class="form-control form-control-sm text-center"
                              v-model.number="item.cantidad" min="1" :max="item.stockDisponible" />
                          </td>
                          <td><small>${{ formatMonto(item.precioUnitario) }}</small></td>
                          <td>
                            <button class="btn btn-sm btn-link text-danger p-0" @click="quitarItemNuevo(idx)">
                              <i class="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <!-- Nota del operador -->
                <div class="mb-2">
                  <label class="form-label small fw-bold">Nota interna (opcional)</label>
                  <input type="text" class="form-control form-control-sm" v-model="motivoNota"
                    placeholder="Ej: cliente no quedó conforme con el talle" />
                </div>
              </div>

              <!-- ─── PASO 3: Confirmación ─── -->
              <div v-if="paso === 3">
                <div class="alert alert-info py-2">
                  <h6 class="fw-bold mb-2"><i class="bi bi-info-circle me-1"></i>Resumen de la operación</h6>
                  <p class="mb-1 small"><strong>Tipo:</strong> {{ labelResolucion(tipoResolucion) }}</p>
                  <p class="mb-1 small"><strong>Prendas devueltas:</strong>
                    <span v-for="(item, idx) in itemsDevueltos" :key="idx">
                      {{ item.nombre }}<span v-if="item.talle"> ({{ item.talle }}/{{ item.color }})</span> ×{{ item.cantidad }}<span v-if="idx < itemsDevueltos.length-1">, </span>
                    </span>
                  </p>
                  <p v-if="esCambio && itemsNuevos.length" class="mb-0 small"><strong>Prendas nuevas:</strong>
                    <span v-for="(item, idx) in itemsNuevos" :key="idx">
                      {{ item.nombre }} ({{ item.talle }}/{{ item.color }}) ×{{ item.cantidad }}<span v-if="idx < itemsNuevos.length-1">, </span>
                    </span>
                  </p>
                </div>

                <!-- Detalle financiero -->
                <div class="row g-3 mb-3">
                  <div class="col-6">
                    <div class="card border-danger">
                      <div class="card-body py-2 text-center">
                        <div class="small text-muted">Total devuelto</div>
                        <div class="fw-bold text-danger fs-5">${{ formatMonto(totalDevuelto) }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="col-6" v-if="esCambio">
                    <div class="card border-success">
                      <div class="card-body py-2 text-center">
                        <div class="small text-muted">Total prenda nueva</div>
                        <div class="fw-bold text-success fs-5">${{ formatMonto(totalNuevo) }}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Acción según tipo -->
                <div v-if="tipoResolucion === 'devolucion_dinero'" class="alert alert-danger py-2">
                  <i class="bi bi-cash me-2"></i>
                  Se le devuelve al cliente: <strong>${{ formatMonto(totalDevuelto) }}</strong>
                </div>
                <div v-else-if="tipoResolucion === 'cambio_mismo_precio'" class="alert alert-secondary py-2">
                  <i class="bi bi-arrow-repeat me-2"></i>
                  Cambio sin diferencia de precio. Sin movimiento de dinero.
                </div>
                <div v-else-if="tipoResolucion === 'cambio_mas_caro'" class="alert alert-success py-2">
                  <i class="bi bi-plus-circle me-2"></i>
                  El cliente paga la diferencia: <strong>${{ formatMonto(diferencia) }}</strong>
                </div>
                <div v-else-if="tipoResolucion === 'cambio_mas_barato'" class="alert alert-warning py-2">
                  <i class="bi bi-cash-stack me-2"></i>
                  Se le devuelve al cliente la diferencia: <strong>${{ formatMonto(diferencia) }}</strong>
                </div>

                <div v-if="errorProcesar" class="alert alert-danger py-2">{{ errorProcesar }}</div>
              </div>

            </div><!-- /modal-body -->

            <div class="modal-footer">
              <button v-if="paso > 1" class="btn btn-outline-secondary" @click="paso--">
                <i class="bi bi-chevron-left me-1"></i>Atrás
              </button>
              <button class="btn btn-secondary ms-auto" @click="cerrarWizard">Cancelar</button>

              <!-- Paso 1 → 2 -->
              <button v-if="paso === 1" class="btn btn-primary"
                :disabled="!itemsDevueltos.length"
                @click="paso = 2">
                Siguiente <i class="bi bi-chevron-right ms-1"></i>
              </button>

              <!-- Paso 2 → 3 -->
              <button v-if="paso === 2" class="btn btn-primary"
                :disabled="!puedeAvanzarPaso2"
                @click="paso = 3">
                Revisar <i class="bi bi-chevron-right ms-1"></i>
              </button>

              <!-- Paso 3 → Confirmar -->
              <button v-if="paso === 3" class="btn btn-success"
                :disabled="procesando"
                @click="confirmarDevolucion">
                <span v-if="procesando" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-check-lg me-1"></i>Confirmar
              </button>
            </div>

          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted } from 'vue';
import devolucionService from '@/services/devolucionService';
import { buscarGlobal } from '@/services/productoService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';
import BarcodeScanner from '@/components/BarcodeScanner.vue';

export default defineComponent({
  name: 'DevolucionesView',
  components: { BarcodeScanner },

  setup() {
    const auth = useAuth();
    // ─── HISTORIAL ───────────────────────────────────────────────
    const historial      = ref([]);
    const stats          = ref(null);
    const cargando       = ref(false);
    const paginaActual   = ref(1);
    const totalPaginas   = ref(1);
    const filtroDesde    = ref('');
    const filtroHasta    = ref('');
    const filtroTipo     = ref('');

    const cargarHistorial = async (pagina = 1) => {
      cargando.value = true;
      paginaActual.value = pagina;
      try {
        const params = { page: pagina, limit: 20 };
        if (filtroDesde.value) params.desde = filtroDesde.value;
        if (filtroHasta.value) params.hasta = filtroHasta.value;
        if (filtroTipo.value)  params.tipoResolucion = filtroTipo.value;
        const { data } = await devolucionService.listar(params);
        historial.value   = data.items || [];
        totalPaginas.value = data.pages || 1;
      } catch (err) {
        console.error(err);
      } finally {
        cargando.value = false;
      }
    };

    const cargarStats = async () => {
      try {
        const params = {};
        if (filtroDesde.value) params.desde = filtroDesde.value;
        if (filtroHasta.value) params.hasta = filtroHasta.value;
        const { data } = await devolucionService.resumen(params);
        stats.value = data;
      } catch (err) {
        console.error(err);
      }
    };

    const irPagina = (p) => cargarHistorial(p);

    onMounted(async () => {
      await Promise.all([cargarHistorial(), cargarStats()]);
    });

    // ─── WIZARD ──────────────────────────────────────────────────
    const wizardAbierto      = ref(false);
    const paso               = ref(1);

    // Paso 1 — prenda devuelta
    const busquedaDevuelto       = ref('');
    const resultadosDevuelto     = ref([]);
    const productoDevueltoModal  = ref(null); // producto con variantes, para seleccionar cuál devuelve
    let debounceDevuelto         = null;

    // Paso 2
    const tipoResolucion     = ref('devolucion_dinero');
    const itemsNuevos        = ref([]);
    const motivoNota         = ref('');
    const busquedaNuevo      = ref('');
    const resultadosNuevo    = ref([]);
    const productoNuevoModal = ref(null);
    let debounceNuevo        = null;

    // Paso 3
    const procesando         = ref(false);
    const errorProcesar      = ref('');

    // Shared
    const itemsDevueltos     = ref([]);

    const opcionesResolucion = [
      { value: 'devolucion_dinero',  label: 'Devolución de dinero', desc: 'El cliente devuelve la prenda y se le reembolsa el dinero.' },
      { value: 'cambio_mismo_precio',label: 'Cambio sin diferencia', desc: 'Misma prenda (otro talle/color) u otra del mismo precio.' },
      { value: 'cambio_mas_caro',    label: 'Cambio (paga diferencia)', desc: 'La prenda nueva es más cara. El cliente abona la diferencia.' },
      { value: 'cambio_mas_barato',  label: 'Cambio (recibe diferencia)', desc: 'La prenda nueva es más barata. Se le devuelve la diferencia.' },
    ];

    const esCambio = computed(() => tipoResolucion.value !== 'devolucion_dinero');

    const totalDevuelto = computed(() =>
      itemsDevueltos.value.reduce((s, i) => s + i.precioUnitario * i.cantidad, 0)
    );
    const totalNuevo = computed(() =>
      itemsNuevos.value.reduce((s, i) => s + i.precioUnitario * i.cantidad, 0)
    );
    const diferencia = computed(() => Math.abs(totalNuevo.value - totalDevuelto.value));

    const puedeAvanzarPaso2 = computed(() => {
      if (!tipoResolucion.value) return false;
      if (esCambio.value && !itemsNuevos.value.length) return false;
      return true;
    });

    const abrirWizard = () => {
      wizardAbierto.value = true;
      paso.value = 1;
      resetWizard();
    };

    const cerrarWizard = () => {
      wizardAbierto.value = false;
    };

    const resetWizard = () => {
      busquedaDevuelto.value      = '';
      resultadosDevuelto.value    = [];
      productoDevueltoModal.value = null;
      itemsDevueltos.value        = [];
      tipoResolucion.value        = 'devolucion_dinero';
      itemsNuevos.value           = [];
      motivoNota.value            = '';
      busquedaNuevo.value         = '';
      resultadosNuevo.value       = [];
      productoNuevoModal.value    = null;
      errorProcesar.value         = '';
    };

    // Scanner lookup (barcode → first matching product for display confirmation)
    const scannerLookupFn = async (code) => {
      const { data } = await buscarGlobal(code);
      const prods = data.productos || [];
      return prods.length ? { ...prods[0], count: prods.length } : null;
    };

    // Paso 1: buscar prenda devuelta
    const buscarProductoDevuelto = () => {
      clearTimeout(debounceDevuelto);
      if (busquedaDevuelto.value.length < 2) { resultadosDevuelto.value = []; return; }
      debounceDevuelto = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaDevuelto.value);
          resultadosDevuelto.value = data.productos || [];
        } catch { resultadosDevuelto.value = []; }
      }, 300);
    };

    const seleccionarProductoDevuelto = (prod) => {
      busquedaDevuelto.value   = '';
      resultadosDevuelto.value = [];
      if (prod.variantes && prod.variantes.length > 0) {
        productoDevueltoModal.value = prod;
      } else {
        // Sin variantes: agregar directamente
        agregarItemDevuelto(prod, null);
      }
    };

    const agregarItemDevuelto = (prod, variante) => {
      const varId = variante ? (variante.id || variante._id) : null;
      const yaExiste = itemsDevueltos.value.findIndex(
        i => i.productoId === prod._id && i.varianteId === varId
      );
      if (yaExiste !== -1) {
        itemsDevueltos.value[yaExiste].cantidad++;
      } else {
        itemsDevueltos.value.push({
          productoId:     prod._id,
          varianteId:     varId,
          nombre:         prod.nombre,
          talle:          variante?.talle || null,
          color:          variante?.color || null,
          cantidad:       1,
          precioUnitario: prod.precio || 0,
        });
      }
      productoDevueltoModal.value = null;
    };

    const quitarItemDevuelto = (idx) => { itemsDevueltos.value.splice(idx, 1); };

    const onBarcodeDevuelto = async (code) => {
      if (!code) return;
      try {
        const { data } = await buscarGlobal(code);
        const productos = data.productos || [];
        if (productos.length === 1) seleccionarProductoDevuelto(productos[0]);
        else if (productos.length > 1) resultadosDevuelto.value = productos;
      } catch { /* ignore */ }
    };

    // Paso 2: búsqueda de producto nuevo
    const buscarProductoNuevo = () => {
      clearTimeout(debounceNuevo);
      if (busquedaNuevo.value.length < 2) { resultadosNuevo.value = []; return; }
      debounceNuevo = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaNuevo.value);
          resultadosNuevo.value = data.productos || [];
        } catch { resultadosNuevo.value = []; }
      }, 300);
    };

    const seleccionarProductoNuevo = (prod) => {
      resultadosNuevo.value  = [];
      busquedaNuevo.value    = '';
      if (prod.variantes && prod.variantes.length > 0) {
        productoNuevoModal.value = prod;
      } else {
        agregarItemNuevo(prod, null);
      }
    };

    const agregarItemNuevo = (prod, variante) => {
      const varId = variante ? (variante.id || variante._id) : null;
      if (variante && (variante.stock || 0) <= 0) return;
      const yaExiste = itemsNuevos.value.findIndex(i => i.productoId === prod._id && i.varianteId === varId);
      if (yaExiste !== -1) {
        itemsNuevos.value[yaExiste].cantidad++;
        productoNuevoModal.value = null;
        return;
      }
      itemsNuevos.value.push({
        productoId:      prod._id,
        varianteId:      varId,
        nombre:          prod.nombre,
        talle:           variante?.talle || null,
        color:           variante?.color || null,
        cantidad:        1,
        precioUnitario:  prod.precio || 0,
        stockDisponible: variante?.stock ?? (prod.stock || 0),
      });
      productoNuevoModal.value = null;
    };

    const quitarItemNuevo = (idx) => { itemsNuevos.value.splice(idx, 1); };

    const onBarcodeNuevo = async (code) => {
      if (!code) return;
      try {
        const { data } = await buscarGlobal(code);
        const productos = data.productos || [];
        if (productos.length === 1) seleccionarProductoNuevo(productos[0]);
        else if (productos.length > 1) resultadosNuevo.value = productos;
      } catch { /* ignore */ }
    };

    // Paso 3: confirmar
    const confirmarDevolucion = async () => {
      procesando.value    = true;
      errorProcesar.value = '';
      try {
        let montoDevuelto = 0;
        let montoCobrado  = 0;
        if (tipoResolucion.value === 'devolucion_dinero') {
          montoDevuelto = totalDevuelto.value;
        } else if (tipoResolucion.value === 'cambio_mas_barato') {
          montoDevuelto = diferencia.value;
        } else if (tipoResolucion.value === 'cambio_mas_caro') {
          montoCobrado  = diferencia.value;
        }

        await devolucionService.procesar({
          ventaOrigenId:  null, // no se requiere el número de venta
          tipoResolucion: tipoResolucion.value,
          motivoNota:     motivoNota.value || null,
          itemsDevueltos: itemsDevueltos.value.map(i => ({
            productoId:     i.productoId,
            varianteId:     i.varianteId,
            cantidad:       i.cantidad,
            precioUnitario: i.precioUnitario,
          })),
          itemsNuevos: itemsNuevos.value.map(i => ({
            productoId:     i.productoId,
            varianteId:     i.varianteId,
            cantidad:       i.cantidad,
            precioUnitario: i.precioUnitario,
          })),
          montoDevuelto,
          montoCobrado,
        });

        registrarActividad({
          accion: 'devolucion_registrada',
          detalle: `Devolución/Cambio registrado. Impacto: $${formatMonto(montoCobrado - montoDevuelto)}`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value,
        }).catch(e => console.error('[Actividad] Error al registrar devolución:', e));

        cerrarWizard();
        await Promise.all([cargarHistorial(), cargarStats()]);
      } catch (err) {
        errorProcesar.value = err.response?.data?.error || 'Error al procesar la devolución';
      } finally {
        procesando.value = false;
      }
    };

    // ─── HELPERS ─────────────────────────────────────────────────
    const formatMonto = (v) => (v ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const formatFecha = (f) => {
      if (!f) return '—';
      return new Date(f).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };
    const labelResolucion = (tipo) => ({
      devolucion_dinero:   'Devolución',
      cambio_mismo_precio: 'Cambio s/dif.',
      cambio_mas_caro:     'Cambio+pago',
      cambio_mas_barato:   'Cambio+devoluc.',
    }[tipo] || tipo);
    const badgeResolucion = (tipo) => ({
      devolucion_dinero:   'bg-danger',
      cambio_mismo_precio: 'bg-secondary',
      cambio_mas_caro:     'bg-success',
      cambio_mas_barato:   'bg-warning text-dark',
    }[tipo] || 'bg-secondary');

    return {
      // historial
      historial, stats, cargando, paginaActual, totalPaginas,
      filtroDesde, filtroHasta, filtroTipo, cargarHistorial, irPagina,
      // wizard
      wizardAbierto, paso, abrirWizard, cerrarWizard,
      // paso 1 — prenda devuelta
      busquedaDevuelto, resultadosDevuelto, productoDevueltoModal,
      buscarProductoDevuelto, seleccionarProductoDevuelto, agregarItemDevuelto, quitarItemDevuelto,
      scannerLookupFn, onBarcodeDevuelto,
      itemsDevueltos,
      // paso 2
      opcionesResolucion, tipoResolucion, esCambio, motivoNota,
      itemsNuevos, busquedaNuevo, resultadosNuevo, productoNuevoModal,
      buscarProductoNuevo, seleccionarProductoNuevo, agregarItemNuevo, quitarItemNuevo,
      onBarcodeNuevo, puedeAvanzarPaso2,
      // paso 3
      procesando, errorProcesar, confirmarDevolucion,
      totalDevuelto, totalNuevo, diferencia,
      // helpers
      formatMonto, formatFecha, labelResolucion, badgeResolucion,
    };
  },
});
</script>
