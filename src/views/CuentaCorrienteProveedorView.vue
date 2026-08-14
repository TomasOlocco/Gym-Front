<template>
  <div class="container mt-4 pb-5" style="max-width: 1100px; margin: 0 auto; padding: 1rem;">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-building me-2"></i>Cuenta Corriente Proveedores
        </h1>
        <small class="text-muted">Compras a crédito y seguimiento de pagos</small>
      </div>
      <button @click="abrirModalCompra()" class="btn btn-tenant shadow-sm">
        <i class="bi bi-plus-lg me-2"></i>Registrar compra
      </button>
    </div>

    <!-- Tabs -->
    <ul class="nav nav-tabs mb-4">
      <li class="nav-item">
        <button class="nav-link" :class="{ active: tab === 'resumen' }" @click="tab = 'resumen'">
          <i class="bi bi-bar-chart-line me-1"></i>Resumen
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="{ active: tab === 'compras' }" @click="tab = 'compras'; cargarCompras()">
          <i class="bi bi-receipt me-1"></i>Todas las compras
          <span v-if="totalDeudaGlobal > 0" class="badge bg-danger ms-1">${{ fmt(totalDeudaGlobal) }}</span>
        </button>
      </li>
    </ul>

    <!-- Spinner global -->
    <appSpinner v-if="cargando">Cargando...</appSpinner>

    <template v-else>
      <!-- ════════════════ TAB: RESUMEN ════════════════ -->
      <div v-if="tab === 'resumen'">
        <!-- Cards de totales -->
        <div class="row g-3 mb-4">
          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm text-center h-100">
              <div class="card-body py-3">
                <i class="bi bi-building display-6 text-tenant"></i>
                <h4 class="fw-bold mt-2 mb-0">{{ resumen.length }}</h4>
                <small class="text-muted">Proveedores</small>
              </div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm text-center h-100">
              <div class="card-body py-3">
                <i class="bi bi-cart3 display-6 text-primary"></i>
                <h4 class="fw-bold mt-2 mb-0">${{ fmt(resumenTotales.totalComprado) }}</h4>
                <small class="text-muted">Total comprado</small>
              </div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm text-center h-100">
              <div class="card-body py-3">
                <i class="bi bi-check-circle display-6 text-success"></i>
                <h4 class="fw-bold mt-2 mb-0 text-success">${{ fmt(resumenTotales.totalPagado) }}</h4>
                <small class="text-muted">Total pagado</small>
              </div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm text-center h-100">
              <div class="card-body py-3">
                <i class="bi bi-exclamation-triangle display-6 text-danger"></i>
                <h4 class="fw-bold mt-2 mb-0 text-danger">${{ fmt(totalDeudaGlobal) }}</h4>
                <small class="text-muted">Deuda pendiente</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabla resumen por proveedor -->
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0 fw-bold"><i class="bi bi-table me-2"></i>Por proveedor</h5>
          </div>
          <div v-if="resumen.length === 0" class="card-body text-center text-muted py-5">
            <i class="bi bi-building display-3 d-block mb-2"></i>
            No hay proveedores con compras registradas.
            <br>
            <button @click="abrirModalCompra()" class="btn btn-outline-primary mt-3">
              <i class="bi bi-plus-lg me-1"></i>Registrar primera compra
            </button>
          </div>
          <div v-else class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Proveedor</th>
                    <th class="text-center">Compras</th>
                    <th class="text-end text-primary">Total comprado</th>
                    <th class="text-end text-success">Pagado</th>
                    <th class="text-end text-danger">Deuda</th>
                    <th class="text-center">Estado</th>
                    <th class="text-center">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in resumen" :key="p._id">
                    <td>
                      <strong>{{ p.nombre }}</strong>
                      <small v-if="p.telefono" class="text-muted d-block">{{ p.telefono }}</small>
                    </td>
                    <td class="text-center">
                      <span class="badge bg-secondary">{{ p.cantidadCompras }}</span>
                    </td>
                    <td class="text-end">${{ fmt(p.totalComprado) }}</td>
                    <td class="text-end text-success">${{ fmt(p.totalComprado - p.totalDeuda) }}</td>
                    <td class="text-end">
                      <span v-if="p.totalDeuda > 0" class="text-danger fw-bold">${{ fmt(p.totalDeuda) }}</span>
                      <span v-else class="text-success"><i class="bi bi-check-circle"></i></span>
                    </td>
                    <td class="text-center">
                      <span
                        v-if="p.cantidadPendientes > 0"
                        class="badge bg-warning text-dark"
                      >{{ p.cantidadPendientes }} pendiente{{ p.cantidadPendientes > 1 ? 's' : '' }}</span>
                      <span v-else class="badge bg-success">Al día</span>
                    </td>
                    <td class="text-center">
                      <button
                        class="btn btn-sm btn-outline-primary"
                        @click="verProveedor(p)"
                      >
                        <i class="bi bi-eye me-1"></i>Ver
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- ════════════════ TAB: TODAS LAS COMPRAS ════════════════ -->
      <div v-if="tab === 'compras'">
        <!-- Filtros -->
        <div class="d-flex gap-2 flex-wrap mb-3">
          <button
            v-for="f in filtrosEstado"
            :key="f.value"
            :class="filtroEstado === f.value ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
            @click="filtroEstado = f.value; pageCompras = 1; cargarCompras()"
          >
            <i :class="f.icon" class="me-1"></i>{{ f.label }}
          </button>
        </div>

        <div v-if="cargandoCompras" class="text-center py-4">
          <div class="spinner-border spinner-border-sm spinner-tenant"></div>
        </div>
        <div v-else-if="compras.length === 0" class="text-center text-muted py-5">
          <i class="bi bi-receipt display-3 d-block mb-2"></i>
          No hay compras {{ filtroEstado ? filtroEstado + 's' : '' }}.
        </div>
        <div v-else class="d-flex flex-column gap-3">
          <div
            v-for="c in compras"
            :key="c._id"
            class="card border-0 shadow-sm"
            style="cursor: pointer;"
            @click="verCompra(c)"
          >
            <div class="card-body py-3 px-4">
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-start gap-2">
                <div>
                  <div class="fw-bold">
                    {{ c.proveedor?.nombre || '—' }}
                    <span v-if="c.nroRemito" class="text-muted fw-normal small ms-2">Remito: {{ c.nroRemito }}</span>
                  </div>
                  <small class="text-muted">{{ formatFecha(c.fecha) }}</small>
                  <small v-if="c.descripcion" class="text-muted d-block">{{ c.descripcion }}</small>
                </div>
                <div class="text-md-end d-flex flex-column align-items-start align-items-md-end gap-1">
                  <span class="fw-bold fs-5 text-tenant">${{ fmt(c.total) }}</span>
                  <span class="badge" :class="estadoClass(c.estado)">{{ estadoLabel(c.estado) }}</span>
                  <small v-if="c.saldo > 0" class="text-danger">
                    Saldo: ${{ fmt(c.saldo) }}
                  </small>
                </div>
              </div>
            </div>
          </div>

          <!-- Paginación -->
          <div v-if="totalPagesCompras > 1" class="d-flex justify-content-center gap-2 mt-2">
            <button class="btn btn-sm btn-outline-secondary" :disabled="pageCompras <= 1" @click="pageCompras--; cargarCompras()">
              <i class="bi bi-chevron-left"></i>
            </button>
            <span class="align-self-center text-muted">{{ pageCompras }} / {{ totalPagesCompras }}</span>
            <button class="btn btn-sm btn-outline-secondary" :disabled="pageCompras >= totalPagesCompras" @click="pageCompras++; cargarCompras()">
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Detalle de proveedor -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="proveedorDetalle" class="modal-overlay" @click.self="proveedorDetalle = null">
        <div class="modal-cc shadow-lg">
          <div class="modal-header-cc bg-tenant text-white px-4 py-3">
            <h5 class="mb-0 fw-bold">
              <i class="bi bi-building me-2"></i>{{ proveedorDetalle.nombre }}
            </h5>
            <button @click="proveedorDetalle = null" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="p-4" style="max-height: 70vh; overflow-y: auto;">
            <!-- Resumen del proveedor -->
            <div class="row g-3 mb-4">
              <div class="col-4 text-center">
                <div class="fw-bold text-primary">${{ fmt(proveedorDetalle.resumen?.totalComprado) }}</div>
                <small class="text-muted">Total comprado</small>
              </div>
              <div class="col-4 text-center">
                <div class="fw-bold text-success">${{ fmt(proveedorDetalle.resumen?.totalPagado) }}</div>
                <small class="text-muted">Pagado</small>
              </div>
              <div class="col-4 text-center">
                <div class="fw-bold text-danger">${{ fmt(proveedorDetalle.resumen?.totalDeuda) }}</div>
                <small class="text-muted">Deuda</small>
              </div>
            </div>

            <!-- Compras del proveedor -->
            <h6 class="fw-bold mb-3"><i class="bi bi-receipt me-1"></i>Compras</h6>
            <div v-if="proveedorDetalle.compras?.length === 0" class="text-muted text-center py-3">
              Sin compras registradas
            </div>
            <div v-else class="d-flex flex-column gap-2">
              <div
                v-for="c in proveedorDetalle.compras"
                :key="c._id"
                class="card border"
                :class="c.estado === 'pagada' ? 'border-success' : c.estado === 'parcial' ? 'border-warning' : 'border-danger'"
                style="cursor: pointer;"
                @click="verCompra(c)"
              >
                <div class="card-body py-2 px-3">
                  <div class="d-flex justify-content-between align-items-start">
                    <div>
                      <small class="text-muted">{{ formatFecha(c.fecha) }}</small>
                      <span v-if="c.nroRemito" class="text-muted ms-2 small">· Remito {{ c.nroRemito }}</span>
                      <div v-if="c.descripcion" class="small">{{ c.descripcion }}</div>
                    </div>
                    <div class="text-end">
                      <div class="fw-bold">${{ fmt(c.total) }}</div>
                      <span class="badge badge-sm" :class="estadoClass(c.estado)">{{ estadoLabel(c.estado) }}</span>
                      <div v-if="c.saldo > 0" class="text-danger small">Saldo: ${{ fmt(c.saldo) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="px-4 py-3 border-top d-flex justify-content-between">
            <button @click="abrirModalCompra(proveedorDetalle._id)" class="btn btn-tenant">
              <i class="bi bi-plus-lg me-1"></i>Nueva compra
            </button>
            <button @click="proveedorDetalle = null" class="btn btn-outline-secondary">Cerrar</button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Detalle de compra -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="compraDetalle" class="modal-overlay" @click.self="compraDetalle = null">
        <div class="modal-cc shadow-lg">
          <div class="modal-header-cc px-4 py-3" :class="compraDetalle.estado === 'pagada' ? 'bg-success text-white' : 'bg-tenant text-white'">
            <h5 class="mb-0 fw-bold">
              <i class="bi bi-receipt me-2"></i>
              Compra a {{ compraDetalle.proveedor?.nombre || '—' }}
            </h5>
            <button @click="compraDetalle = null" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="p-4" style="max-height: 70vh; overflow-y: auto;">
            <!-- Info compra -->
            <div class="row g-3 mb-3">
              <div class="col-6">
                <small class="text-muted d-block">Fecha</small>
                <strong>{{ formatFecha(compraDetalle.fecha) }}</strong>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Estado</small>
                <span class="badge" :class="estadoClass(compraDetalle.estado)">{{ estadoLabel(compraDetalle.estado) }}</span>
              </div>
              <div class="col-6" v-if="compraDetalle.nroRemito">
                <small class="text-muted d-block">Remito</small>
                <strong>{{ compraDetalle.nroRemito }}</strong>
              </div>
              <div class="col-6" v-if="compraDetalle.descripcion">
                <small class="text-muted d-block">Descripción</small>
                <strong>{{ compraDetalle.descripcion }}</strong>
              </div>
            </div>

            <!-- Items -->
            <h6 class="fw-bold mb-2"><i class="bi bi-list-ul me-1"></i>Items</h6>
            <div class="table-responsive mb-3">
              <table class="table table-sm table-bordered mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Descripción</th>
                    <th class="text-center">Cant.</th>
                    <th class="text-end">P. Unit.</th>
                    <th class="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in compraDetalle.items" :key="item._id">
                    <td>{{ item.descripcion }}</td>
                    <td class="text-center">{{ item.cantidad }}</td>
                    <td class="text-end">${{ fmt(item.precioUnitario) }}</td>
                    <td class="text-end">${{ fmt(item.subtotal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Totales -->
            <div class="card bg-light border-0 mb-3">
              <div class="card-body py-2">
                <div class="d-flex justify-content-between"><span>Total compra:</span><span class="fw-bold">${{ fmt(compraDetalle.total) }}</span></div>
                <div class="d-flex justify-content-between text-success"><span>Pagado:</span><span class="fw-bold">${{ fmt(compraDetalle.totalPagado) }}</span></div>
                <div class="d-flex justify-content-between text-danger fw-bold border-top pt-1 mt-1">
                  <span>Saldo pendiente:</span>
                  <span>${{ fmt(compraDetalle.saldo) }}</span>
                </div>
              </div>
            </div>

            <!-- Historial de pagos -->
            <h6 class="fw-bold mb-2"><i class="bi bi-wallet2 me-1"></i>Pagos registrados</h6>
            <div v-if="compraDetalle.pagos?.length === 0" class="text-muted small mb-3">
              Sin pagos registrados
            </div>
            <div v-else class="d-flex flex-column gap-1 mb-3">
              <div
                v-for="p in compraDetalle.pagos"
                :key="p._id"
                class="d-flex justify-content-between align-items-center px-3 py-2 bg-light rounded"
              >
                <div>
                  <small class="text-muted">{{ formatFecha(p.fecha) }}</small>
                  <span class="badge bg-secondary ms-2">{{ p.metodo }}</span>
                  <span v-if="p.referencia" class="text-muted small ms-1">· {{ p.referencia }}</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="fw-bold text-success">${{ fmt(p.monto) }}</span>
                  <button
                    class="btn btn-sm btn-outline-danger py-0 px-1"
                    title="Revertir pago"
                    @click="revertirPagoHandler(p)"
                  >
                    <i class="bi bi-arrow-counterclockwise"></i>
                  </button>
                </div>
              </div>
            </div>

            <!-- Registrar nuevo pago -->
            <div v-if="compraDetalle.estado !== 'pagada'" class="card border-0 bg-light p-3">
              <h6 class="fw-bold mb-2"><i class="bi bi-plus-circle me-1 text-success"></i>Registrar pago</h6>
              <div class="row g-2">
                <div class="col-12 col-md-4">
                  <input v-model.number="formPago.monto" type="number" step="0.01" class="form-control form-control-sm" placeholder="Monto" />
                </div>
                <div class="col-6 col-md-4">
                  <select v-model="formPago.metodo" class="form-select form-select-sm">
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia</option>
                    <option value="cheque">Cheque</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div class="col-6 col-md-4">
                  <input v-model="formPago.referencia" type="text" class="form-control form-control-sm" placeholder="Referencia (opcional)" />
                </div>
                <div class="col-12">
                  <button
                    @click="confirmarPago"
                    class="btn btn-sm btn-success w-100"
                    :disabled="registrandoPago || !formPago.monto || formPago.monto <= 0"
                  >
                    <span v-if="registrandoPago" class="spinner-border spinner-border-sm me-1"></span>
                    <i v-else class="bi bi-check2 me-1"></i>
                    Confirmar pago de ${{ fmt(formPago.monto || 0) }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="px-4 py-3 border-top d-flex justify-content-between">
            <button
              v-if="compraDetalle.pagos?.length === 0"
              @click="eliminarCompraHandler(compraDetalle)"
              class="btn btn-sm btn-outline-danger"
            >
              <i class="bi bi-trash me-1"></i>Eliminar
            </button>
            <div v-else></div>
            <button @click="compraDetalle = null" class="btn btn-outline-secondary">Cerrar</button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Nueva Compra -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="mostrarModalCompra" class="modal-overlay" @click.self="mostrarModalCompra = false">
        <div class="modal-cc shadow-lg">
          <div class="modal-header-cc bg-tenant text-white px-4 py-3">
            <h5 class="mb-0 fw-bold"><i class="bi bi-cart-plus me-2"></i>Registrar compra</h5>
            <button @click="mostrarModalCompra = false" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="p-4" style="max-height: 70vh; overflow-y: auto;">
            <!-- Proveedor -->
            <div class="mb-3">
              <label class="form-label fw-semibold">Proveedor <span class="text-danger">*</span></label>
              <select v-model="formCompra.proveedorId" class="form-select">
                <option value="">— Seleccionar proveedor —</option>
                <option v-for="p in proveedoresLista" :key="p._id" :value="p._id">{{ p.nombre }}</option>
              </select>
            </div>

            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label fw-semibold">N° Remito</label>
                <input v-model="formCompra.nroRemito" type="text" class="form-control" placeholder="Ej: 0001-00012345" />
              </div>
              <div class="col-6">
                <label class="form-label fw-semibold">Descripción</label>
                <input v-model="formCompra.descripcion" type="text" class="form-control" placeholder="Ej: Aceites y filtros" />
              </div>
            </div>

            <!-- Items -->
            <h6 class="fw-bold mb-2"><i class="bi bi-list-ul me-1"></i>Items</h6>
            <div v-for="(item, idx) in formCompra.items" :key="idx" class="card border mb-2">
              <div class="card-body p-3">
                <div class="d-flex justify-content-between mb-2">
                  <small class="badge bg-light text-dark">Item {{ idx + 1 }}</small>
                  <button v-if="formCompra.items.length > 1" @click="formCompra.items.splice(idx, 1)" class="btn btn-sm btn-outline-danger py-0 px-1">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
                <div class="mb-2">
                  <input v-model="item.descripcion" type="text" class="form-control form-control-sm" placeholder="Descripción del producto" />
                </div>
                <div class="row g-2">
                  <div class="col-4">
                    <label class="form-label mb-0" style="font-size:0.75rem;">Cantidad</label>
                    <input v-model.number="item.cantidad" type="number" step="0.01" min="0.01" class="form-control form-control-sm" />
                  </div>
                  <div class="col-4">
                    <label class="form-label mb-0" style="font-size:0.75rem;">P. Unit.</label>
                    <input v-model.number="item.precioUnitario" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                  </div>
                  <div class="col-4">
                    <label class="form-label mb-0" style="font-size:0.75rem;">Subtotal</label>
                    <div class="form-control form-control-sm bg-light">${{ fmt((item.cantidad || 0) * (item.precioUnitario || 0)) }}</div>
                  </div>
                </div>
              </div>
            </div>
            <button @click="formCompra.items.push({ descripcion: '', cantidad: 1, precioUnitario: 0 })" class="btn btn-sm btn-outline-primary w-100 mb-3">
              <i class="bi bi-plus-lg me-1"></i>Agregar item
            </button>

            <!-- Total -->
            <div class="card bg-light border-0">
              <div class="card-body py-2 d-flex justify-content-between fw-bold fs-5">
                <span>Total:</span>
                <span class="text-tenant">${{ fmt(totalFormCompra) }}</span>
              </div>
            </div>
          </div>
          <div class="px-4 py-3 border-top d-flex justify-content-end gap-2">
            <button @click="mostrarModalCompra = false" class="btn btn-outline-secondary">Cancelar</button>
            <button @click="confirmarCompra" class="btn btn-tenant" :disabled="creandoCompra || !formCompra.proveedorId || totalFormCompra <= 0">
              <span v-if="creandoCompra" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2 me-1"></i>Guardar compra
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';
import {
  obtenerResumenCC,
  obtenerCompras,
  obtenerCCProveedor,
  crearCompra,
  registrarPago,
  eliminarCompra,
  revertirPago,
} from '@/services/cuentaCorrienteService';
import { obtenerProveedores } from '@/services/proveedorService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'CuentaCorrienteProveedorView',
  components: { appSpinner },

  setup() {
    const cargando = ref(false);
    const tab = ref('resumen');

    // ── Resumen ──
    const resumen = ref([]);

    const resumenTotales = computed(() => ({
      totalComprado: resumen.value.reduce((s, p) => s + p.totalComprado, 0),
      totalPagado: resumen.value.reduce((s, p) => s + (p.totalComprado - p.totalDeuda), 0),
    }));

    const totalDeudaGlobal = computed(() =>
      resumen.value.reduce((s, p) => s + p.totalDeuda, 0)
    );

    // ── Compras ──
    const compras = ref([]);
    const pageCompras = ref(1);
    const totalPagesCompras = ref(1);
    const filtroEstado = ref('');
    const cargandoCompras = ref(false);

    const filtrosEstado = [
      { value: '', label: 'Todas', icon: 'bi bi-list' },
      { value: 'pendiente', label: 'Pendientes', icon: 'bi bi-clock' },
      { value: 'parcial', label: 'Parciales', icon: 'bi bi-hourglass-split' },
      { value: 'pagada', label: 'Pagadas', icon: 'bi bi-check-circle' },
    ];

    // ── Detalles / modales ──
    const proveedorDetalle = ref(null);
    const compraDetalle = ref(null);
    const mostrarModalCompra = ref(false);

    // ── Form nueva compra ──
    const proveedoresLista = ref([]);
    const creandoCompra = ref(false);
    const formCompra = reactive({
      proveedorId: '',
      nroRemito: '',
      descripcion: '',
      items: [{ descripcion: '', cantidad: 1, precioUnitario: 0 }],
    });
    const totalFormCompra = computed(() =>
      formCompra.items.reduce((s, i) => s + (i.cantidad || 0) * (i.precioUnitario || 0), 0)
    );

    // ── Form pago ──
    const formPago = reactive({ monto: null, metodo: 'efectivo', referencia: '' });
    const registrandoPago = ref(false);

    // ── Carga inicial ──
    async function cargarResumen() {
      cargando.value = true;
      try {
        const { data } = await obtenerResumenCC();
        resumen.value = data;
      } catch (e) {
        console.error(e);
      } finally {
        cargando.value = false;
      }
    }

    async function cargarCompras() {
      cargandoCompras.value = true;
      try {
        const { data } = await obtenerCompras({
          estado: filtroEstado.value,
          page: pageCompras.value,
          limit: 20,
        });
        compras.value = data.compras;
        totalPagesCompras.value = data.pages;
      } catch (e) {
        console.error(e);
      } finally {
        cargandoCompras.value = false;
      }
    }

    // ── Acciones ──
    async function verProveedor(p) {
      try {
        const { data } = await obtenerCCProveedor(p._id);
        proveedorDetalle.value = data;
      } catch (e) {
        console.error(e);
      }
    }

    function verCompra(c) {
      compraDetalle.value = { ...c };
      formPago.monto = c.saldo > 0 ? c.saldo : null;
      formPago.metodo = 'efectivo';
      formPago.referencia = '';
    }

    async function abrirModalCompra(proveedorIdPresel = '') {
      formCompra.proveedorId = proveedorIdPresel || '';
      formCompra.nroRemito = '';
      formCompra.descripcion = '';
      formCompra.items = [{ descripcion: '', cantidad: 1, precioUnitario: 0 }];
      // Cargar lista de proveedores si hace falta
      if (proveedoresLista.value.length === 0) {
        const { data } = await obtenerProveedores();
        proveedoresLista.value = data;
      }
      mostrarModalCompra.value = true;
      // Cerrar el modal del proveedor si estaba abierto
      proveedorDetalle.value = null;
    }

    async function confirmarCompra() {
      creandoCompra.value = true;
      try {
        await crearCompra({
          proveedorId: formCompra.proveedorId,
          nroRemito: formCompra.nroRemito || undefined,
          descripcion: formCompra.descripcion || undefined,
          items: formCompra.items.filter(i => i.descripcion && i.cantidad > 0 && i.precioUnitario >= 0),
        });
        mostrarModalCompra.value = false;
        await cargarResumen();
        if (tab.value === 'compras') await cargarCompras();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al guardar compra');
      } finally {
        creandoCompra.value = false;
      }
    }

    async function confirmarPago() {
      if (!compraDetalle.value) return;
      registrandoPago.value = true;
      try {
        const { data } = await registrarPago(compraDetalle.value._id, {
          monto: formPago.monto,
          metodo: formPago.metodo,
          referencia: formPago.referencia || undefined,
        });
        // Actualizar compra detalle in place
        compraDetalle.value.saldo = data.compra.saldo;
        compraDetalle.value.estado = data.compra.estado;
        compraDetalle.value.totalPagado = data.compra.totalPagado;
        compraDetalle.value.pagos = [data.pago, ...(compraDetalle.value.pagos || [])];
        formPago.monto = data.compra.saldo > 0 ? data.compra.saldo : null;
        formPago.referencia = '';
        await cargarResumen();
        if (tab.value === 'compras') await cargarCompras();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al registrar pago');
      } finally {
        registrandoPago.value = false;
      }
    }

    async function revertirPagoHandler(pago) {
      if (!confirm(`¿Revertir el pago de $${pago.monto}?`)) return;
      try {
        await revertirPago(pago._id);
        // Recargar la compra detalle quitando el pago revertido y recalculando el saldo
        if (compraDetalle.value) {
          const pagosActualizados = compraDetalle.value.pagos.filter(p => p._id !== pago._id);
          const nuevoTotalPagado = pagosActualizados.reduce((s, p) => s + p.monto, 0);
          const nuevoSaldo = compraDetalle.value.total - nuevoTotalPagado;
          compraDetalle.value.pagos = pagosActualizados;
          compraDetalle.value.totalPagado = nuevoTotalPagado;
          compraDetalle.value.saldo = nuevoSaldo;
          compraDetalle.value.estado =
            nuevoSaldo <= 0 ? 'pagada' : nuevoTotalPagado > 0 ? 'parcial' : 'pendiente';
        }
        await cargarResumen();
        if (tab.value === 'compras') await cargarCompras();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al revertir pago');
      }
    }

    async function eliminarCompraHandler(compra) {
      if (!confirm(`¿Eliminar esta compra de $${compra.total}?`)) return;
      try {
        await eliminarCompra(compra._id);
        compraDetalle.value = null;
        await cargarResumen();
        if (tab.value === 'compras') await cargarCompras();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al eliminar compra');
      }
    }

    // ── Helpers ──
    const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const formatFecha = (f) => new Date(f).toLocaleDateString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });

    const estadoClass = (e) => ({
      'bg-danger': e === 'pendiente',
      'bg-warning text-dark': e === 'parcial',
      'bg-success': e === 'pagada',
    });

    const estadoLabel = (e) => ({ pendiente: 'Pendiente', parcial: 'Parcial', pagada: 'Pagada' }[e] || e);

    onMounted(() => cargarResumen());

    return {
      cargando, tab, resumen, resumenTotales, totalDeudaGlobal,
      compras, pageCompras, totalPagesCompras, filtroEstado, filtrosEstado, cargandoCompras,
      proveedorDetalle, compraDetalle, mostrarModalCompra,
      proveedoresLista, formCompra, creandoCompra, totalFormCompra,
      formPago, registrandoPago,
      cargarResumen, cargarCompras,
      verProveedor, verCompra, abrirModalCompra, confirmarCompra,
      confirmarPago, revertirPagoHandler, eliminarCompraHandler,
      fmt, formatFecha, estadoClass, estadoLabel,
    };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}

.modal-cc {
  background: white;
  border-radius: 12px;
  width: 95%;
  max-width: 640px;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header-cc {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
