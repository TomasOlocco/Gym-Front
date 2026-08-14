<template>
  <div class="container mt-4">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-3 gap-2">
      <div>
        <h1 class="fw-bold mb-1 text-tenant">
          <i class="bi bi-boxes me-2"></i>Abastecimiento
        </h1>
        <p class="text-muted mb-0">Reponer mercadería y gestionar pedidos a proveedores</p>
      </div>
      <router-link to="/stock-bajo" class="btn btn-outline-warning btn-sm">
        <i class="bi bi-exclamation-triangle me-1"></i>Ver bajo stock
      </router-link>
    </div>

    <!-- Tabs -->
    <ul class="nav nav-tabs mb-4">
      <li class="nav-item">
        <button class="nav-link" :class="tabActiva === 'reponer' ? 'active fw-semibold' : ''" @click="tabActiva = 'reponer'">
          <i class="bi bi-box-seam me-2"></i>Reponer Stock
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="tabActiva === 'pedidos' ? 'active fw-semibold' : ''" @click="tabActiva = 'pedidos'">
          <i class="bi bi-clipboard2-check me-2"></i>Pedidos a Proveedores
        </button>
      </li>
    </ul>

    <!-- TAB: Reponer Stock -->
    <div v-if="tabActiva === 'reponer'">

    <!-- Info de origen -->
    <div v-if="origenMsg" class="alert alert-info alert-dismissible fade show py-2 d-flex align-items-center">
      <i class="bi bi-info-circle me-2"></i>
      <span>{{ origenMsg }}</span>
      <button type="button" class="btn-close" @click="origenMsg = ''"></button>
    </div>

    <!-- Buscador de producto -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <label class="form-label fw-semibold">
          <i class="bi bi-search me-1"></i>Buscar producto para agregar
        </label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input
            v-model="busqueda"
            type="text"
            class="form-control"
            placeholder="Escribí el nombre del producto..."
            @input="buscarProductos"
            autocomplete="off"
          />
          <button v-if="busqueda" class="btn btn-outline-secondary" @click="busqueda = ''; resultados = [];">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <div class="mt-2">
          <BarcodeScanner
            btn-text="📷 Escanear código de barras"
            btn-class="btn-outline-primary w-100 py-2 fw-semibold"
            :lookupFn="scannerLookupFn"
            @detected="onBarcodeDetectedRepo"
          />
        </div>

        <!-- Resultados de busqueda -->
        <div v-if="resultados.length > 0 && busqueda.length > 1" class="list-group mt-2 shadow-sm" style="max-height: 250px; overflow-y: auto;">
          <button
            v-for="p in resultados"
            :key="p._id"
            type="button"
            class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
            @click="seleccionarProducto(p)"
          >
            <div>
              <strong>{{ p.nombre }}</strong>
              <small class="text-muted d-block">{{ p.descripcion || '' }}</small>
            </div>
            <div class="text-end">
              <span class="badge" :class="p.stock <= umbralStock ? 'bg-danger' : 'bg-secondary'">Stock: {{ p.stock }}</span>
              <span class="badge bg-primary ms-1">${{ p.precio }}</span>
              <span v-if="p.precioCompra" class="badge bg-light text-dark ms-1">Compra: ${{ p.precioCompra }}</span>
            </div>
          </button>
        </div>

        <!-- No encontrado -->
        <div v-if="busqueda.length >= 2 && resultados.length === 0 && !buscandoProductos" class="text-muted small mt-2">
          <i class="bi bi-info-circle me-1"></i>No se encontraron productos con "{{ busqueda }}"
        </div>
      </div>
    </div>

    <!-- Productos seleccionados para reponer -->
    <div v-if="items.length > 0" class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white d-flex justify-content-between align-items-center">
        <h5 class="mb-0 fw-bold"><i class="bi bi-list-check me-2"></i>Productos a reponer ({{ items.length }})</h5>
        <button @click="items = []" class="btn btn-sm btn-outline-danger">
          <i class="bi bi-trash me-1"></i>Limpiar todo
        </button>
      </div>
      <div class="card-body p-0">
        <!-- Desktop: tabla -->
        <div class="table-responsive d-none d-md-block">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Producto</th>
                <th class="text-center" style="width: 100px;">Cantidad</th>
                <th class="text-end" style="width: 140px;">Precio lote</th>
                <th class="text-end" style="width: 140px;">Precio compra (u.)</th>
                <th class="text-center" style="width: 110px;">% Ganancia</th>
                <th class="text-end" style="width: 140px;">Precio sugerido</th>
                <th class="text-end" style="width: 140px;">Precio actual</th>
                <th class="text-center" style="width: 130px;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(item, idx) in items" :key="idx">
              <tr :class="{ 'table-warning': item.precioSugerido !== item.precioActual }">
                <td>
                  <strong>{{ item.nombre }}</strong>
                  <small class="text-muted d-block">
                    Stock: <span :class="item.stockActual <= umbralStock ? 'text-danger fw-bold' : ''">{{ item.stockActual }}</span>
                    → <span class="text-success fw-bold">{{ item.stockActual + (item.cantidad || 0) }}</span>
                  </small>
                </td>
                <td>
                  <input v-model.number="item.cantidad" type="number" class="form-control text-center" min="1"
                    @input="onCantidadChange(item)" />
                </td>
                <td>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input v-model.number="item.precioLote" type="number" class="form-control text-end" min="0" step="0.01"
                      placeholder="Total lote"
                      @input="onPrecioLoteChange(item)" />
                  </div>
                </td>
                <td>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input v-model.number="item.precioCompra" type="number" class="form-control text-end" min="0" step="0.01"
                      @input="onPrecioCompraChange(item)" />
                  </div>
                </td>
                <td>
                  <div class="input-group">
                    <input v-model.number="item.porcentajeGanancia" type="number" class="form-control text-center" min="0" step="1"
                      @input="calcularPrecioSugerido(item)" />
                    <span class="input-group-text">%</span>
                  </div>
                </td>
                <td class="text-end fw-bold text-tenant">
                  ${{ item.precioSugerido.toFixed(2) }}
                </td>
                <td class="text-end">
                  <span :class="item.precioSugerido !== item.precioActual ? 'text-danger' : 'text-success'">
                    ${{ item.precioActual }}
                  </span>
                </td>
                <td class="text-center">
                  <button
                    v-if="item.precioSugerido !== item.precioActual"
                    @click="confirmarCambioPrecio(item)"
                    class="btn btn-sm btn-warning me-1"
                    title="Usar precio sugerido"
                  >
                    <i class="bi bi-check2"></i>
                  </button>
                  <button @click="quitarItem(idx)" class="btn btn-sm btn-outline-danger" title="Quitar">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </td>
              </tr>
              <!-- Fila extra para perecederos -->
              <tr v-if="item.perecedero" class="table-light">
                <td colspan="8" class="py-1 px-3">
                  <div class="d-flex align-items-center gap-3">
                    <i class="bi bi-calendar-x text-warning"></i>
                    <div>
                      <label class="form-label small mb-0 fw-semibold">Fecha vencimiento</label>
                      <input v-model="item.fechaVencimiento" type="date" class="form-control form-control-sm" style="width: 160px;" required />
                    </div>
                    <div>
                      <label class="form-label small mb-0 fw-semibold">Proveedor ID (opcional)</label>
                      <input v-model.number="item.proveedorId" type="number" class="form-control form-control-sm" style="width: 120px;" placeholder="ID" />
                    </div>
                  </div>
                </td>
              </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- Mobile: cards -->
        <div class="d-md-none p-3 d-flex flex-column gap-3">
          <div v-for="(item, idx) in items" :key="idx" class="card border" :class="{ 'border-warning': item.precioSugerido !== item.precioActual }">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <strong>{{ item.nombre }}</strong>
                  <small class="text-muted d-block">
                    Stock: {{ item.stockActual }} → <span class="text-success">{{ item.stockActual + (item.cantidad || 0) }}</span>
                  </small>
                </div>
                <button @click="quitarItem(idx)" class="btn btn-sm btn-outline-danger"><i class="bi bi-x-lg"></i></button>
              </div>
              <div class="row g-2">
                <div class="col-6 col-sm-3">
                  <label class="form-label small mb-1">Cantidad</label>
                  <input v-model.number="item.cantidad" type="number" class="form-control form-control-sm text-center" min="1"
                    @input="onCantidadChange(item)" />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small mb-1">$ Lote</label>
                  <input v-model.number="item.precioLote" type="number" class="form-control form-control-sm text-end" min="0" step="0.01"
                    placeholder="Total"
                    @input="onPrecioLoteChange(item)" />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small mb-1">$ Compra (u.)</label>
                  <input v-model.number="item.precioCompra" type="number" class="form-control form-control-sm text-end" min="0" step="0.01"
                    @input="onPrecioCompraChange(item)" />
                </div>
                <div class="col-6 col-sm-3">
                  <label class="form-label small mb-1">% Ganancia</label>
                  <input v-model.number="item.porcentajeGanancia" type="number" class="form-control form-control-sm text-center" min="0"
                    @input="calcularPrecioSugerido(item)" />
                </div>
              </div>
              <!-- Perecedero fields mobile -->
              <div v-if="item.perecedero" class="row g-2 mt-1">
                <div class="col-6">
                  <label class="form-label small mb-1"><i class="bi bi-calendar-x text-warning me-1"></i>Vencimiento</label>
                  <input v-model="item.fechaVencimiento" type="date" class="form-control form-control-sm" required />
                </div>
                <div class="col-6">
                  <label class="form-label small mb-1">Proveedor ID</label>
                  <input v-model.number="item.proveedorId" type="number" class="form-control form-control-sm" placeholder="Opcional" />
                </div>
              </div>
              <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                <div>
                  <small class="text-muted">Sugerido: </small>
                  <strong class="text-tenant">${{ item.precioSugerido.toFixed(2) }}</strong>
                </div>
                <div>
                  <small class="text-muted">Actual: </small>
                  <span :class="item.precioSugerido !== item.precioActual ? 'text-danger' : 'text-success'">${{ item.precioActual }}</span>
                </div>
                <button
                  v-if="item.precioSugerido !== item.precioActual"
                  @click="confirmarCambioPrecio(item)"
                  class="btn btn-sm btn-warning"
                >
                  <i class="bi bi-check2 me-1"></i>Usar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Resumen y confirmar -->
    <div v-if="items.length > 0" class="card border-0 shadow-sm mb-4" style="border-left: 4px solid var(--primary-color) !important;">
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-12 col-md-6">
            <h5 class="mb-1 fw-bold">
              <i class="bi bi-clipboard-data me-2 text-tenant"></i>Resumen de reposición
            </h5>
            <div class="d-flex gap-4 flex-wrap mt-2">
              <div>
                <small class="text-muted d-block">Productos</small>
                <strong class="fs-5">{{ items.length }}</strong>
              </div>
              <div>
                <small class="text-muted d-block">Unidades</small>
                <strong class="fs-5">{{ totalUnidades }}</strong>
              </div>
              <div>
                <small class="text-muted d-block">Costo total</small>
                <strong class="fs-5 text-danger">${{ costoTotal.toFixed(2) }}</strong>
              </div>
              <div v-if="preciosModificados > 0">
                <small class="text-muted d-block">Precios a actualizar</small>
                <strong class="fs-5 text-warning">{{ preciosModificados }}</strong>
              </div>
            </div>
          </div>
          <div class="col-12 col-md-6 text-md-end mt-3 mt-md-0">
            <button
              v-if="preciosModificados > 0"
              @click="aplicarTodosLosPrecios"
              class="btn btn-warning me-2 mb-2 mb-md-0"
            >
              <i class="bi bi-check-all me-1"></i>Aplicar todos los precios sugeridos
            </button>
            <button @click="confirmarReposicion" class="btn btn-success btn-lg" :disabled="reponiendo">
              <span v-if="reponiendo" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check2-all me-2"></i>
              Confirmar reposición
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mensaje vacio -->
    <div v-if="items.length === 0 && !busqueda" class="text-center text-muted py-5">
      <i class="bi bi-box-seam display-1 mb-3 d-block text-tenant"></i>
      <h4 class="fw-bold">Buscá productos para reponer</h4>
      <p class="mb-4">Ingresá el precio de compra y el porcentaje de ganancia deseado para calcular automáticamente el precio de venta sugerido.</p>
      <div class="d-flex gap-3 justify-content-center flex-wrap">
        <router-link to="/stock-bajo" class="btn btn-outline-warning">
          <i class="bi bi-exclamation-triangle me-2"></i>Ver productos con bajo stock
        </router-link>
        <router-link to="/pedidos" class="btn btn-outline-primary">
          <i class="bi bi-clipboard-check me-2"></i>Ver pedidos pendientes
        </router-link>
      </div>
    </div>

    <!-- Exito -->
    <div v-if="exitoMsg" class="alert alert-success alert-dismissible fade show mt-3">
      <i class="bi bi-check-circle me-2"></i>{{ exitoMsg }}
      <button type="button" class="btn-close" @click="exitoMsg = ''"></button>
    </div>

    </div><!-- /tab reponer -->

    <!-- TAB: Pedidos a Proveedores -->
    <div v-if="tabActiva === 'pedidos'">
      <div class="row g-4 justify-content-center">
        <div class="col-12 col-md-8 col-lg-6">
          <div class="card border-0 shadow-sm text-center p-4">
            <div class="mb-3">
              <i class="bi bi-clipboard2-check display-4 text-primary"></i>
            </div>
            <h4 class="fw-bold mb-2">Pedidos a Proveedores</h4>
            <p class="text-muted mb-4">
              Registrá pedidos pendientes a mayoristas, seguí su estado (pendiente → en camino → recibido) y vinculá la mercadería recibida directamente con la reposición de stock.
            </p>
            <div class="d-grid gap-2">
              <router-link to="/pedidos" class="btn btn-primary btn-lg">
                <i class="bi bi-clipboard2-check me-2"></i>Ver pedidos pendientes
              </router-link>
              <button @click="tabActiva = 'reponer'" class="btn btn-outline-secondary">
                <i class="bi bi-box-seam me-2"></i>Volver a Reponer Stock
              </button>
            </div>
          </div>
        </div>

        <!-- Workflow visual -->
        <div class="col-12">
          <div class="card border-0 bg-light">
            <div class="card-body py-3">
              <h6 class="fw-bold mb-3 text-center text-muted">Flujo de abastecimiento</h6>
              <div class="d-flex flex-wrap justify-content-center align-items-center gap-2 text-center">
                <div class="px-3 py-2 bg-white rounded shadow-sm border" style="min-width:120px">
                  <i class="bi bi-exclamation-triangle text-warning d-block mb-1"></i>
                  <small class="fw-semibold">1. Bajo Stock</small>
                  <div style="font-size:0.7rem" class="text-muted">se detecta necesidad</div>
                </div>
                <i class="bi bi-arrow-right text-muted"></i>
                <div class="px-3 py-2 bg-white rounded shadow-sm border" style="min-width:120px">
                  <i class="bi bi-clipboard2-plus text-primary d-block mb-1"></i>
                  <small class="fw-semibold">2. Crear Pedido</small>
                  <div style="font-size:0.7rem" class="text-muted">al proveedor</div>
                </div>
                <i class="bi bi-arrow-right text-muted"></i>
                <div class="px-3 py-2 bg-white rounded shadow-sm border" style="min-width:120px">
                  <i class="bi bi-truck text-info d-block mb-1"></i>
                  <small class="fw-semibold">3. En camino</small>
                  <div style="font-size:0.7rem" class="text-muted">seguimiento</div>
                </div>
                <i class="bi bi-arrow-right text-muted"></i>
                <div class="px-3 py-2 bg-white rounded shadow-sm border border-success" style="min-width:120px">
                  <i class="bi bi-box-seam text-success d-block mb-1"></i>
                  <small class="fw-semibold">4. Reponer Stock</small>
                  <div style="font-size:0.7rem" class="text-muted">actualizar precios</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div><!-- /tab pedidos -->

  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { reponerStockLote } from '@/services/productoService';
import api from '@/services/api';
import BarcodeScanner from '@/components/BarcodeScanner.vue';
import { useAuth } from '@/composables/useAuth';

export default {
  name: 'ReposicionStockView',
  components: { BarcodeScanner },

  setup() {
    const auth = useAuth();
    const umbralStock = auth.umbralStock;
    const tabActiva = ref('reponer');
    const busqueda = ref('');
    const resultados = ref([]);
    const items = ref([]);
    const reponiendo = ref(false);
    const exitoMsg = ref('');
    const origenMsg = ref('');
    const buscandoProductos = ref(false);

    let debounceTimer = null;

    const buscarProductos = () => {
      clearTimeout(debounceTimer);
      if (busqueda.value.length < 2) {
        resultados.value = [];
        return;
      }
      buscandoProductos.value = true;
      debounceTimer = setTimeout(async () => {
        try {
          const { data } = await api.get('/Productos', {
            params: { q: busqueda.value, limit: 10 },
          });
          const idsEnLista = new Set(items.value.map(i => i.productoId));
          resultados.value = (data.productos || []).filter(p => !idsEnLista.has(p._id));
        } catch (e) {
          console.error('Error buscando productos:', e);
        } finally {
          buscandoProductos.value = false;
        }
      }, 300);
    };

    const seleccionarProducto = (producto) => {
      const precioCompra = producto.precioCompra || 0;
      const item = {
        productoId: producto._id,
        nombre: producto.nombre,
        stockActual: producto.stock,
        precioActual: producto.precio,
        cantidad: 1,
        precioCompra,
        precioLote: precioCompra,
        porcentajeGanancia: producto.precioCompra && producto.precio
          ? Math.round(((producto.precio - producto.precioCompra) / producto.precioCompra) * 100)
          : 40,
        precioSugerido: producto.precio,
        perecedero: producto.perecedero || false,
        fechaVencimiento: '',
        proveedorId: null,
      };
      items.value.push(item);
      busqueda.value = '';
      resultados.value = [];
    };

    const calcularPrecioSugerido = (item) => {
      if (item.precioCompra > 0 && item.porcentajeGanancia >= 0) {
        item.precioSugerido = Number((item.precioCompra * (1 + item.porcentajeGanancia / 100)).toFixed(2));
      }
    };

    const onPrecioLoteChange = (item) => {
      if (item.precioLote > 0 && item.cantidad > 0) {
        item.precioCompra = Number((item.precioLote / item.cantidad).toFixed(2));
        calcularPrecioSugerido(item);
      }
    };

    const onPrecioCompraChange = (item) => {
      if (item.precioCompra >= 0 && item.cantidad > 0) {
        item.precioLote = Number((item.precioCompra * item.cantidad).toFixed(2));
        calcularPrecioSugerido(item);
      }
    };

    const onCantidadChange = (item) => {
      if (item.precioLote > 0 && item.cantidad > 0) {
        item.precioCompra = Number((item.precioLote / item.cantidad).toFixed(2));
        calcularPrecioSugerido(item);
      }
    };

    const confirmarCambioPrecio = (item) => {
      item.precioActual = item.precioSugerido;
    };

    const aplicarTodosLosPrecios = () => {
      items.value.forEach(item => {
        if (item.precioSugerido !== item.precioActual) {
          item.precioActual = item.precioSugerido;
        }
      });
    };

    const quitarItem = (idx) => {
      items.value.splice(idx, 1);
    };

    const totalUnidades = computed(() => items.value.reduce((s, i) => s + (i.cantidad || 0), 0));
    const costoTotal = computed(() => items.value.reduce((s, i) => s + (i.cantidad || 0) * (i.precioCompra || 0), 0));
    const preciosModificados = computed(() => items.value.filter(i => i.precioSugerido !== i.precioActual).length);

    const confirmarReposicion = async () => {
      if (items.value.length === 0) return;
      reponiendo.value = true;
      try {
        const itemsPayload = items.value.map(i => ({
          productoId: i.productoId,
          cantidad: i.cantidad,
          precioCompra: i.precioCompra,
          nuevoPrecioVenta: i.precioActual,
          fechaVencimiento: i.perecedero && i.fechaVencimiento ? i.fechaVencimiento : undefined,
          proveedorId: i.proveedorId || undefined,
        }));
        await reponerStockLote(itemsPayload);
        exitoMsg.value = `Se repusieron ${totalUnidades.value} unidades de ${items.value.length} producto(s) exitosamente.`;
        items.value = [];
      } catch (error) {
        console.error('Error al reponer stock:', error);
        alert('Error al reponer stock. Intenta de nuevo.');
      } finally {
        reponiendo.value = false;
      }
    };

    // Soporte para items pre-cargados (desde PedidosPendientes o BajoStock)
    const cargarDesdeQuery = () => {
      try {
        const stored = localStorage.getItem('reposicion_items');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            items.value = parsed.map(p => ({
              productoId: p.productoId,
              nombre: p.nombre || 'Producto',
              stockActual: p.stockActual || 0,
              precioActual: p.precioActual || 0,
              cantidad: p.cantidad || 1,
              precioCompra: p.precioCompra || 0,
              precioLote: (p.precioCompra || 0) * (p.cantidad || 1),
              porcentajeGanancia: p.precioCompra ? Math.round(((p.precioActual - p.precioCompra) / p.precioCompra) * 100) : 40,
              precioSugerido: p.precioActual || 0,
              perecedero: p.perecedero || false,
              fechaVencimiento: p.fechaVencimiento || '',
              proveedorId: p.proveedorId || null,
            }));
            items.value.forEach(calcularPrecioSugerido);
            origenMsg.value = `Se cargaron ${parsed.length} producto(s) automáticamente. Revisá las cantidades y precios antes de confirmar.`;
          }
          localStorage.removeItem('reposicion_items');
        }
      } catch (e) {
        console.error('Error cargando items desde localStorage:', e);
      }
    };

    onMounted(cargarDesdeQuery);

    let pendingScanProducts = null;

    const scannerLookupFn = async (code) => {
      const promise = api.get('/Productos', { params: { q: code, limit: 10 } }).then(({ data }) => data.productos || []);
      pendingScanProducts = promise;
      const prods = await promise;
      if (prods.length === 0) return null;
      return { nombre: prods[0].nombre, stock: prods[0].stock, precio: prods[0].precioCompra ?? prods[0].precio, count: prods.length };
    };

    const onBarcodeDetectedRepo = async (code) => {
      busqueda.value = code;
      buscandoProductos.value = true;
      try {
        let prods;
        if (pendingScanProducts !== null) {
          prods = await pendingScanProducts;
          pendingScanProducts = null;
        } else {
          const { data } = await api.get('/Productos', { params: { q: code, limit: 10 } });
          prods = data.productos || [];
        }
        if (prods.length === 1) {
          seleccionarProducto(prods[0]);
        } else if (prods.length > 1) {
          resultados.value = prods.filter(p => !items.value.some(i => i.productoId === p._id));
        } else {
          resultados.value = [];
          alert('No se encontró ningún producto con ese código de barras.');
        }
      } catch (e) {
        console.error('Error buscando por código:', e);
      } finally {
        buscandoProductos.value = false;
      }
    };

    return {
      tabActiva,
      busqueda,
      resultados,
      items,
      reponiendo,
      exitoMsg,
      origenMsg,
      buscandoProductos,
      totalUnidades,
      costoTotal,
      preciosModificados,
      umbralStock,
      buscarProductos,
      seleccionarProducto,
      calcularPrecioSugerido,
      onPrecioLoteChange,
      onPrecioCompraChange,
      onCantidadChange,
      confirmarCambioPrecio,
      aplicarTodosLosPrecios,
      quitarItem,
      confirmarReposicion,
      scannerLookupFn,
      onBarcodeDetectedRepo,
    };
  },
};
</script>

<style scoped>
.list-group-item:hover {
  background-color: #fff8e1;
}
</style>
