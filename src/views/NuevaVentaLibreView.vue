<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex align-items-center gap-3 mb-4">
      <button @click="$router.push('/')" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left"></i>
      </button>
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-tools me-2"></i>Venta y Servicio
        </h1>
        <small class="text-muted">Registrá repuestos y/o servicios, con o sin cliente</small>
      </div>
    </div>

    <template v-if="!ventaExitosa">
      <div class="row g-4">

        <!-- ══ Columna izquierda: cliente / vehículo + productos + servicios ══ -->
        <div class="col-12 col-lg-7">

          <!-- ─── Sección cliente/vehículo ─── -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-semibold"><i class="bi bi-person me-2 text-tenant"></i>Cliente y/o Vehículo <span class="text-muted fw-normal fs-6">(opcional)</span></h5>
            </div>
            <div class="card-body pb-2">

              <!-- Cliente seleccionado -->
              <div v-if="clienteSeleccionado" class="alert alert-primary py-2 d-flex justify-content-between align-items-center mb-3">
                <div>
                  <i class="bi bi-person-check-fill me-2"></i>
                  <strong>{{ clienteSeleccionado.nombre }} {{ clienteSeleccionado.apellido || '' }}</strong>
                  <span v-if="clienteSeleccionado.telefono" class="ms-2 text-muted small">{{ clienteSeleccionado.telefono }}</span>
                </div>
                <button class="btn btn-sm btn-outline-danger" @click="limpiarCliente">
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>

              <!-- Búsqueda por nombre -->
              <div v-if="!clienteSeleccionado" class="mb-2">
                <label class="form-label small fw-semibold">Buscar cliente por nombre</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text"><i class="bi bi-search"></i></span>
                  <input type="text" class="form-control" placeholder="Nombre o apellido..."
                    v-model="busquedaCliente" @input="buscarCliente" autocomplete="off" />
                  <button v-if="busquedaCliente" class="btn btn-outline-secondary" @click="busquedaCliente=''; resultadosCliente=[]">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
                <div v-if="resultadosCliente.length" class="list-group mt-1" style="max-height:160px;overflow-y:auto">
                  <button v-for="c in resultadosCliente" :key="c._id" type="button"
                    class="list-group-item list-group-item-action py-1 px-2"
                    @click="seleccionarCliente(c)">
                    <strong>{{ c.nombre }} {{ c.apellido || '' }}</strong>
                    <span v-if="c.telefono" class="text-muted ms-2 small">{{ c.telefono }}</span>
                  </button>
                </div>
              </div>

              <!-- Separador o -->
              <div v-if="!clienteSeleccionado" class="text-center text-muted small my-2">— o buscá por patente —</div>

              <!-- Búsqueda por patente -->
              <div class="mb-3">
                <label class="form-label small fw-semibold">
                  <i class="bi bi-car-front me-1"></i>
                  {{ vehiculoSeleccionado ? 'Vehículo asignado' : 'Buscar por patente' }}
                </label>

                <div v-if="vehiculoSeleccionado" class="alert alert-info py-2 d-flex justify-content-between align-items-center mb-0">
                  <div>
                    <i class="bi bi-car-front-fill me-2"></i>
                    <strong>{{ vehiculoSeleccionado.patente }}</strong>
                    <span v-if="vehiculoSeleccionado.marca" class="ms-2 text-muted">
                      {{ vehiculoSeleccionado.marca }} {{ vehiculoSeleccionado.modelo }} {{ vehiculoSeleccionado.anio || '' }}
                    </span>
                    <span v-if="vehiculoSeleccionado.km" class="ms-2 badge bg-secondary">{{ vehiculoSeleccionado.km }} km</span>
                  </div>
                  <button class="btn btn-sm btn-outline-danger" @click="limpiarVehiculo">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>

                <div v-else class="input-group input-group-sm">
                  <span class="input-group-text"><i class="bi bi-car-front"></i></span>
                  <input type="text" class="form-control" placeholder="ABC123..."
                    v-model="busquedaPatente" @input="buscarPatente"
                    style="text-transform:uppercase" autocomplete="off" />
                  <button v-if="busquedaPatente" class="btn btn-outline-secondary" @click="busquedaPatente=''; resultadosPatente=[]">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
                <div class="d-flex gap-2 mt-2">
                  <router-link v-if="!clienteSeleccionado" to="/clientes" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-person-plus me-1"></i>Crear cliente
                  </router-link>
                  <router-link to="/vehiculos" class="btn btn-sm btn-outline-secondary">
                    <i class="bi bi-car-front me-1"></i>Registrar vehículo
                  </router-link>
                </div>
                <div v-if="resultadosPatente.length" class="list-group mt-1" style="max-height:160px;overflow-y:auto">
                  <button v-for="v in resultadosPatente" :key="v._id" type="button"
                    class="list-group-item list-group-item-action py-1 px-2"
                    @click="seleccionarVehiculo(v)">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{{ v.patente }}</strong>
                        <span v-if="v.marca" class="ms-2 text-muted small">{{ v.marca }} {{ v.modelo }}</span>
                      </div>
                      <small v-if="v.cliente" class="text-muted">
                        <i class="bi bi-person me-1"></i>{{ v.cliente.nombre }}
                      </small>
                    </div>
                  </button>
                </div>
                <div v-else-if="busquedaPatente.length >= 2 && !resultadosPatente.length" class="text-muted small mt-1">
                  <i class="bi bi-info-circle me-1"></i>Patente no encontrada. Podés seguir sin vehículo.
                </div>
              </div>
            </div>
          </div>

          <!-- ─── Productos del inventario ─── -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
              <h5 class="mb-0 fw-semibold"><i class="bi bi-box-seam me-2 text-tenant"></i>Repuestos / Productos</h5>
              <BarcodeScanner
                btn-text="Escanear"
                btn-class="btn-sm"
                :lookupFn="scannerLookupFn"
                @detected="onBarcodeDetected"
              />
            </div>
            <div class="card-body">
              <div class="input-group mb-2">
                <span class="input-group-text"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control" placeholder="Buscar producto..."
                  v-model="busquedaProducto" @input="buscarProductoDebounced" autocomplete="off" />
                <button v-if="busquedaProducto" class="btn btn-outline-secondary" @click="busquedaProducto=''; resultadosProducto=[]">
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>

              <!-- Resultados -->
              <div v-if="resultadosProducto.length" class="list-group mb-2" style="max-height:250px;overflow-y:auto">
                <div v-for="prod in resultadosProducto" :key="prod._id"
                  class="list-group-item d-flex justify-content-between align-items-center py-2">
                  <div>
                    <strong class="d-block">{{ prod.nombre }}</strong>
                    <small class="text-muted">
                      ${{ fmt(prod.precio) }} ·
                      <span :class="prod.stock <= 3 ? 'text-danger fw-bold' : 'text-muted'">Stock: {{ prod.stock }}</span>
                    </small>
                  </div>
                  <div class="d-flex gap-2 align-items-center">
                    <span v-if="prod.variantes?.length" class="badge bg-light text-dark border">{{ prod.variantes.length }} var.</span>
                    <button class="btn btn-sm btn-tenant" :disabled="prod.stock <= 0 || yaAgregado(prod._id)"
                      @click="agregarProducto(prod)">
                      <i class="bi" :class="yaAgregado(prod._id) ? 'bi-check-lg' : 'bi-plus-lg'"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Selector variante -->
              <div v-if="productoVarianteModal" class="card border-primary mb-2">
                <div class="card-header bg-primary bg-opacity-10 py-1 d-flex justify-content-between align-items-center">
                  <small class="fw-bold">{{ productoVarianteModal.nombre }} — elegí variante</small>
                  <button class="btn btn-sm btn-link text-muted p-0" @click="productoVarianteModal=null"><i class="bi bi-x-lg"></i></button>
                </div>
                <div class="card-body py-2 d-flex flex-wrap gap-2">
                  <button v-for="v in productoVarianteModal.variantes" :key="v.id"
                    class="btn btn-sm" :class="v.stock > 0 ? 'btn-outline-primary' : 'btn-outline-secondary'"
                    :disabled="v.stock <= 0"
                    @click="agregarConVariante(productoVarianteModal, v)">
                    {{ v.talle }} / {{ v.color }} <small class="ms-1">({{ v.stock }})</small>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- ─── Servicios mano de obra ─── -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
              <div>
                <h5 class="mb-0 fw-semibold"><i class="bi bi-wrench me-2 text-warning"></i>Servicios / Mano de Obra</h5>
                <small class="text-warning"><i class="bi bi-info-circle me-1"></i>Los precios son de referencia — podés modificarlos antes de confirmar</small>
              </div>
              <button class="btn btn-sm btn-outline-warning" @click="agregarServicio">
                <i class="bi bi-plus-lg me-1"></i>Agregar servicio
              </button>
            </div>
            <div class="card-body">
              <div v-if="!servicios.length" class="text-center text-muted py-3 small">
                <i class="bi bi-wrench fs-3 d-block mb-1 text-warning opacity-50"></i>
                Agregá cambio de aceite, filtro, mano de obra, etc.
              </div>

              <!-- Servicios quick-add -->
              <div class="d-flex flex-wrap gap-2 mb-3">
                <button v-for="s in serviciosRapidos" :key="s.nombre" type="button"
                  class="btn btn-sm btn-outline-secondary"
                  @click="agregarServicioRapido(s)">
                  + {{ s.nombre }}
                  <span v-if="s.precio > 0" class="ms-1 text-muted">${{ s.precio.toLocaleString('es-AR') }}</span>
                </button>
              </div>

              <div v-for="(srv, idx) in servicios" :key="idx" class="d-flex gap-2 align-items-center mb-2">
                <input type="text" class="form-control form-control-sm flex-grow-1"
                  v-model="srv.descripcion" placeholder="Descripción del servicio..." />
                <div class="input-group input-group-sm" style="width:130px">
                  <span class="input-group-text">$</span>
                  <input type="number" class="form-control" v-model.number="srv.precio" min="0" step="100" placeholder="Precio" />
                </div>
                <input type="number" class="form-control form-control-sm" style="width:60px"
                  v-model.number="srv.cantidad" min="1" title="Cantidad" />
                <button class="btn btn-sm btn-link text-danger p-0" @click="quitarServicio(idx)">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>

        </div><!-- /col izquierda -->

        <!-- ══ Columna derecha: carrito ══ -->
        <div class="col-12 col-lg-5">
          <div class="card border-0 shadow-sm sticky-top" style="top: 80px">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-semibold"><i class="bi bi-cart me-2 text-tenant"></i>Resumen</h5>
            </div>
            <div class="card-body p-0">

              <!-- Items de inventario -->
              <div v-if="items.length">
                <div class="px-3 pt-2 pb-1">
                  <small class="text-muted fw-semibold text-uppercase">Repuestos</small>
                </div>
                <div class="list-group list-group-flush">
                  <div v-for="(item, idx) in items" :key="idx"
                    class="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                    <div class="flex-grow-1 me-2">
                      <small class="fw-semibold d-block">{{ item.nombre }}</small>
                      <small class="text-muted">${{ fmt(item.precio) }} c/u</small>
                    </div>
                    <div class="d-flex align-items-center gap-1">
                      <button class="btn btn-sm btn-outline-secondary p-0 px-1" @click="cambiarCantidad(idx, -1)">−</button>
                      <span class="fw-bold" style="min-width:24px;text-align:center">{{ item.cantidad }}</span>
                      <button class="btn btn-sm btn-outline-secondary p-0 px-1" @click="cambiarCantidad(idx, 1)">+</button>
                    </div>
                    <div class="ms-2 text-end" style="min-width:80px">
                      <small class="fw-bold">${{ fmt(item.precio * item.cantidad) }}</small>
                    </div>
                    <button class="btn btn-sm btn-link text-danger p-0 ms-1" @click="quitarItem(idx)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Items de servicio -->
              <div v-if="serviciosConPrecio.length">
                <div class="px-3 pt-2 pb-1">
                  <small class="text-muted fw-semibold text-uppercase">Servicios</small>
                </div>
                <div class="list-group list-group-flush">
                  <div v-for="(srv, idx) in serviciosConPrecio" :key="idx"
                    class="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                    <div>
                      <small class="fw-semibold d-block text-warning">{{ srv.descripcion }}</small>
                      <small class="text-muted">${{ fmt(srv.precio) }} × {{ srv.cantidad }}</small>
                    </div>
                    <small class="fw-bold">${{ fmt(srv.precio * srv.cantidad) }}</small>
                  </div>
                </div>
              </div>

              <!-- Vacío -->
              <div v-if="!items.length && !serviciosConPrecio.length" class="text-center text-muted py-5">
                <i class="bi bi-cart fs-1 d-block mb-2 opacity-25"></i>
                <small>El carrito está vacío</small>
              </div>

            </div>

            <!-- Total + pago -->
            <div class="card-footer bg-light">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="fw-bold fs-5">Total</span>
                <span class="fw-bold fs-4 text-tenant">${{ fmt(totalVenta) }}</span>
              </div>

              <!-- Tipo de pago -->
              <div class="mb-3">
                <label class="form-label small fw-semibold mb-1">Forma de pago</label>
                <div class="d-flex flex-wrap gap-2">
                  <button v-for="op in opcionesPago" :key="op.value"
                    type="button" class="btn btn-sm flex-fill"
                    :class="tipoPago === op.value ? 'btn-tenant' : 'btn-outline-secondary'"
                    @click="tipoPago = op.value">
                    {{ op.label }}
                  </button>
                </div>
                <div v-if="tipoPago === 'cuenta_corriente' && !clienteSeleccionado" class="alert alert-warning py-1 mt-2 small">
                  <i class="bi bi-exclamation-triangle me-1"></i>Cuenta corriente requiere un cliente.
                </div>
              </div>

              <!-- Cuotas -->
              <div class="mb-3" v-if="tipoPago !== 'cuenta_corriente'">
                <label class="form-label small fw-semibold mb-1">Cuotas</label>
                <div class="d-flex flex-wrap gap-2">
                  <button v-for="n in [1,2,3,6,12]" :key="n" type="button"
                    class="btn btn-sm"
                    :class="cantidadCuotas === n ? 'btn-tenant' : 'btn-outline-secondary'"
                    @click="cantidadCuotas = n">
                    {{ n === 1 ? 'Contado' : n + 'c' }}
                  </button>
                </div>
                <div v-if="cantidadCuotas > 1" class="mt-2">
                  <label class="form-label small fw-semibold mb-1">Recargo por cuotas (%)</label>
                  <div class="input-group input-group-sm" style="max-width:200px">
                    <input v-model.number="recargoCuotas" type="number" min="0" max="200" step="0.5" class="form-control" placeholder="0" />
                    <span class="input-group-text">%</span>
                  </div>
                  <small class="text-muted d-block mt-1">
                    Total con recargo: <strong>${{ fmt(totalConRecargo) }}</strong>
                    <span class="text-muted ms-1">({{ cantidadCuotas }} cuotas de ${{ fmt(totalConRecargo / cantidadCuotas) }})</span>
                  </small>
                </div>
              </div>

              <button class="btn btn-tenant w-100 fw-bold py-2"
                :disabled="!puedeConfirmar || creando"
                @click="confirmarVenta">
                <span v-if="creando" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-check-lg me-1"></i>
                Confirmar Venta{{ totalConRecargo !== totalVenta ? ' ($' + fmt(totalConRecargo) + ')' : '' }}
              </button>
            </div>
          </div>
        </div>

      </div><!-- /row -->
    </template>

    <!-- ═══ Resultado ═══ -->
    <div v-else class="text-center py-5">
      <i class="bi bi-check-circle-fill text-success display-3 mb-3 d-block"></i>
      <h3 class="fw-bold mb-1">¡Venta registrada!</h3>
      <p class="text-muted">Venta #{{ ventaExitosa._id }} · Total: ${{ fmt(ventaExitosa.total) }}</p>
      <div class="d-flex justify-content-center gap-3 mt-3">
        <button class="btn btn-outline-secondary" @click="reiniciar">
          <i class="bi bi-plus-lg me-1"></i>Nueva venta
        </button>
        <button v-if="clienteSeleccionadoFinal" class="btn btn-primary"
          @click="$router.push({ name: 'clienteDetalle', params: { id: clienteSeleccionadoFinal } })">
          Ver cliente
        </button>
      </div>
    </div>

  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue';
import { buscarGlobal, buscarPorPatente } from '@/services/productoService';
import { crearVenta } from '@/services/ventaService';
import BarcodeScanner from '@/components/BarcodeScanner.vue';
import { useTenant } from '@/composables/useTenant';

export default defineComponent({
  name: 'NuevaVentaLibreView',
  components: { BarcodeScanner },

  setup() {
    const tenant = useTenant();

    // ─── Cliente / Vehículo ───────────────────────────────────────
    const busquedaCliente      = ref('');
    const resultadosCliente    = ref([]);
    const clienteSeleccionado  = ref(null);

    const busquedaPatente      = ref('');
    const resultadosPatente    = ref([]);
    const vehiculoSeleccionado = ref(null);

    let debounceCliente = null;
    let debouncePatente = null;

    const buscarCliente = () => {
      clearTimeout(debounceCliente);
      if (busquedaCliente.value.length < 2) { resultadosCliente.value = []; return; }
      debounceCliente = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaCliente.value);
          resultadosCliente.value = data.clientes || [];
        } catch { resultadosCliente.value = []; }
      }, 300);
    };

    const seleccionarCliente = (c) => {
      clienteSeleccionado.value = c;
      busquedaCliente.value     = '';
      resultadosCliente.value   = [];
    };

    const limpiarCliente = () => {
      clienteSeleccionado.value = null;
    };

    const buscarPatente = () => {
      clearTimeout(debouncePatente);
      const q = busquedaPatente.value.toUpperCase().replace(/\s/g, '');
      if (q.length < 2) { resultadosPatente.value = []; return; }
      debouncePatente = setTimeout(async () => {
        try {
          const { data } = await buscarPorPatente(q);
          resultadosPatente.value = data.vehiculos || [];
        } catch { resultadosPatente.value = []; }
      }, 300);
    };

    const seleccionarVehiculo = (v) => {
      vehiculoSeleccionado.value = v;
      busquedaPatente.value      = '';
      resultadosPatente.value    = [];
      // Si el vehículo tiene cliente y no hay cliente ya seleccionado, auto-asignar
      if (v.cliente && !clienteSeleccionado.value) {
        clienteSeleccionado.value = v.cliente;
      }
    };

    const limpiarVehiculo = () => {
      vehiculoSeleccionado.value = null;
    };

    // ─── Productos ────────────────────────────────────────────────
    const busquedaProducto    = ref('');
    const resultadosProducto  = ref([]);
    const productoVarianteModal = ref(null);
    const items               = ref([]);
    let debounceProducto      = null;

    const buscarProductoDebounced = () => {
      clearTimeout(debounceProducto);
      if (busquedaProducto.value.length < 2) { resultadosProducto.value = []; return; }
      debounceProducto = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaProducto.value);
          resultadosProducto.value = data.productos || [];
        } catch { resultadosProducto.value = []; }
      }, 300);
    };

    const yaAgregado = (id) => items.value.some(i => i.productoId === id && !i.varianteId);

    const agregarProducto = (prod) => {
      if (prod.variantes?.length) { productoVarianteModal.value = prod; return; }
      if (yaAgregado(prod._id)) return;
      items.value.push({
        productoId: prod._id,
        nombre:     prod.nombre,
        precio:     prod.precio,
        cantidad:   1,
        stockDisponible: prod.stock,
      });
    };

    const agregarConVariante = (prod, variante) => {
      const key = `${prod._id}-${variante.id}`;
      if (items.value.some(i => i._varKey === key)) return;
      items.value.push({
        productoId:      prod._id,
        varianteId:      variante.id,
        _varKey:         key,
        nombre:          `${prod.nombre} — ${[variante.talle, variante.color].filter(Boolean).join('/')}`,
        precio:          prod.precio,
        cantidad:        1,
        stockDisponible: variante.stock,
      });
      productoVarianteModal.value = null;
    };

    const cambiarCantidad = (idx, delta) => {
      const item = items.value[idx];
      const nueva = item.cantidad + delta;
      if (nueva >= 1 && nueva <= item.stockDisponible) item.cantidad = nueva;
    };

    const quitarItem = (idx) => items.value.splice(idx, 1);

    // ─── Escáner ─────────────────────────────────────────────────
    let pendingScan = null;

    const scannerLookupFn = async (code) => {
      const p = buscarGlobal(code).then(({ data }) => data.productos || []);
      pendingScan = p;
      const prods = await p;
      return prods.length ? { nombre: prods[0].nombre, stock: prods[0].stock, precio: prods[0].precio, count: prods.length } : null;
    };

    const onBarcodeDetected = async (code) => {
      try {
        let prods;
        if (pendingScan) { prods = await pendingScan; pendingScan = null; }
        else { const { data } = await buscarGlobal(code); prods = data.productos || []; }
        if (prods.length === 1) agregarProducto(prods[0]);
        else resultadosProducto.value = prods;
      } catch { /* ignore */ }
    };

    // ─── Servicios ────────────────────────────────────────────────
    // serviciosRapidos viene del tenant (tenant.config.js → GET /Config)
    const serviciosRapidos = computed(() =>
      tenant.preciosServicios?.length
        ? tenant.preciosServicios
        : [
            { nombre: 'Cambio de aceite', precio: 0 },
            { nombre: 'Cambio de filtro', precio: 0 },
            { nombre: 'Alineación',       precio: 0 },
            { nombre: 'Balanceo',         precio: 0 },
            { nombre: 'Cambio de frenos', precio: 0 },
            { nombre: 'Revisión general', precio: 0 },
          ]
    );

    const servicios = ref([]);

    const agregarServicio = () => {
      servicios.value.push({ descripcion: '', precio: 0, cantidad: 1 });
    };

    const agregarServicioRapido = (srv) => {
      // srv puede ser objeto {nombre, precio} o string (fallback)
      const nombre = typeof srv === 'string' ? srv : srv.nombre;
      const precio = typeof srv === 'string' ? 0 : (srv.precio || 0);
      // Si ya existe ese servicio en la lista, solo incrementar cantidad
      const existing = servicios.value.find(s => s.descripcion === nombre);
      if (existing) { existing.cantidad++; return; }
      servicios.value.push({ descripcion: nombre, precio, cantidad: 1 });
    };

    const quitarServicio = (idx) => servicios.value.splice(idx, 1);

    const serviciosConPrecio = computed(() =>
      servicios.value.filter(s => s.descripcion && s.precio > 0)
    );

    // ─── Pago ─────────────────────────────────────────────────────
    const tipoPago       = ref('efectivo');
    const cantidadCuotas = ref(1);    const recargoCuotas  = ref(0);
    const opcionesPago = [
      { value: 'efectivo',         label: 'Efectivo' },
      { value: 'tarjeta',          label: 'Tarjeta' },
      { value: 'transferencia',    label: 'Transfer.' },
      { value: 'mercadopago',      label: 'MP' },
      { value: 'cuenta_corriente', label: 'Cta Cte.' },
    ];

    const totalVenta = computed(() => {
      const totalItems    = items.value.reduce((s, i) => s + i.precio * i.cantidad, 0);
      const totalServicios = serviciosConPrecio.value.reduce((s, i) => s + i.precio * i.cantidad, 0);
      return Number((totalItems + totalServicios).toFixed(2));
    });

    const totalConRecargo = computed(() => {
      if (cantidadCuotas.value <= 1 || !recargoCuotas.value) return totalVenta.value;
      return Number((totalVenta.value * (1 + recargoCuotas.value / 100)).toFixed(2));
    });

    const puedeConfirmar = computed(() => {
      if (totalVenta.value <= 0) return false;
      if (tipoPago.value === 'cuenta_corriente' && !clienteSeleccionado.value) return false;
      return true;
    });

    // ─── Confirmar ────────────────────────────────────────────────
    const creando          = ref(false);
    const ventaExitosa     = ref(null);
    const clienteSeleccionadoFinal = ref(null);

    const confirmarVenta = async () => {
      if (!puedeConfirmar.value) return;

      const total = totalConRecargo.value;
      const cuotas = cantidadCuotas.value;
      let msg = `Confirmar venta por $${fmt(total)}`;
      if (cuotas > 1) msg += ` en ${cuotas} cuotas de $${fmt(total / cuotas)}`;
      if (recargoCuotas.value > 0 && cuotas > 1) msg += ` (recargo ${recargoCuotas.value}%)`;
      if (!window.confirm(msg)) return;

      creando.value = true;
      try {
        const body = {
          clienteId:      clienteSeleccionado.value?._id || null,
          vehiculoId:     vehiculoSeleccionado.value?._id || null,
          cantidadCuotas: cuotas,
          recargoCuotas:  recargoCuotas.value || 0,
          tipoPago:       tipoPago.value,
          items: items.value.map(i => ({
            productoId: i.productoId,
            cantidad:   i.cantidad,
            ...(i.varianteId ? { varianteId: i.varianteId } : {}),
          })),
          servicios: serviciosConPrecio.value.map(s => ({
            descripcion: s.descripcion,
            precio:      s.precio,
            cantidad:    s.cantidad,
          })),
        };

        const { data } = await crearVenta(body);
        clienteSeleccionadoFinal.value = clienteSeleccionado.value?._id || null;
        ventaExitosa.value = data;
      } catch (err) {
        const msg = err.response?.data?.error || 'No se pudo crear la venta.';
        alert(msg);
      } finally {
        creando.value = false;
      }
    };

    const reiniciar = () => {
      ventaExitosa.value       = null;
      items.value              = [];
      servicios.value          = [];
      clienteSeleccionado.value  = null;
      vehiculoSeleccionado.value = null;
      tipoPago.value           = 'efectivo';
      cantidadCuotas.value     = 1;
      recargoCuotas.value      = 0;
      busquedaProducto.value   = '';
      resultadosProducto.value = [];
    };

    // ─── Helpers ─────────────────────────────────────────────────
    const fmt = (n) => Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    return {
      // cliente/vehículo
      busquedaCliente, resultadosCliente, clienteSeleccionado,
      busquedaPatente, resultadosPatente, vehiculoSeleccionado,
      buscarCliente, seleccionarCliente, limpiarCliente,
      buscarPatente, seleccionarVehiculo, limpiarVehiculo,
      // productos
      busquedaProducto, resultadosProducto, productoVarianteModal,
      items, buscarProductoDebounced, yaAgregado,
      agregarProducto, agregarConVariante, cambiarCantidad, quitarItem,
      scannerLookupFn, onBarcodeDetected,
      // servicios
      servicios, serviciosConPrecio, serviciosRapidos,
      agregarServicio, agregarServicioRapido, quitarServicio,
      // pago
      tipoPago, cantidadCuotas, recargoCuotas, opcionesPago,
      totalVenta, totalConRecargo, puedeConfirmar,
      // confirmar
      creando, ventaExitosa, clienteSeleccionadoFinal,
      confirmarVenta, reiniciar,
      fmt,
    };
  },
});
</script>
