<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex align-items-center gap-3 mb-4">
      <button @click="volver" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left"></i>
      </button>
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-cart-plus me-2"></i>Nueva Venta
        </h1>
        <small class="text-muted d-block">Agregá productos al carrito y registrá la venta</small>
        <p class="text-muted mb-0" v-if="cliente">
          Cliente: <strong>{{ cliente.nombre }} {{ cliente.apellido || '' }}</strong>
        </p>
      </div>
    </div>

    <appSpinner v-if="cargandoInicial">Cargando datos...</appSpinner>

    <template v-else>
      <div class="row g-4">
        <!-- Columna izquierda: Buscar y agregar productos -->
        <div class="col-12 col-lg-7">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
              <h5 class="mb-0"><i class="bi bi-search me-2 text-tenant"></i>Agregar productos</h5>
              <BarcodeScanner
                btn-text="Escanear"
                btn-class="btn-sm"
                :lookupFn="scannerLookupFn"
                @detected="onBarcodeDetected"
              />
            </div>
            <div class="card-body">
              <!-- Buscador directo de productos -->
              <div class="mb-3">
                <div class="input-group input-group-lg" style="box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 10px; overflow: hidden;">
                  <span class="input-group-text bg-white border-0">
                    <i class="bi bi-search text-tenant"></i>
                  </span>
                  <input
                    v-model="busquedaProducto"
                    type="search"
                    class="form-control border-0"
                    placeholder="Escribí el nombre del producto..."
                    @input="buscarProductoDirecto"
                    autocomplete="off"
                    style="font-size: 1rem;"
                  />
                  <button v-if="busquedaProducto" class="btn border-0 bg-white" @click="busquedaProducto = ''; resultadosBusqueda = [];">
                    <i class="bi bi-x-lg text-muted"></i>
                  </button>
                </div>
              </div>

              <!-- Filtro por categoría (secundario) -->
              <div class="mb-3">
                <div class="d-flex gap-2 flex-wrap">
                  <button
                    :class="categoriaSeleccionada === '' ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
                    @click="categoriaSeleccionada = ''; cargarProductos()"
                  >
                    Todas
                  </button>
                  <button
                    v-for="cat in categorias"
                    :key="cat._id"
                    :class="categoriaSeleccionada === cat._id ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
                    @click="categoriaSeleccionada = cat._id; cargarProductos()"
                  >
                    {{ cat.nombre }}
                  </button>
                </div>
              </div>

              <!-- Spinner productos -->
              <div v-if="cargandoProductos || buscandoDirecto" class="text-center py-3">
                <div class="spinner-border spinner-border-sm spinner-tenant"></div>
                <small class="ms-2 text-muted">Buscando productos...</small>
              </div>

              <!-- Resultados de busqueda directa -->
              <div v-else-if="busquedaProducto.length >= 2 && resultadosBusqueda.length > 0"
                class="list-group list-group-flush" style="max-height: 350px; overflow-y: auto;">
                <div
                  v-for="prod in resultadosBusqueda"
                  :key="prod._id"
                  class="list-group-item d-flex justify-content-between align-items-center hover-item"
                >
                  <div>
                    <strong>{{ prod.nombre }}</strong>
                    <small class="text-muted d-block">
                      {{ prod.categoria?.nombre || '' }}
                      <span v-if="prod.descripcion"> — {{ prod.descripcion }}</span>
                    </small>
                    <small>
                      <span class="text-success fw-bold">${{ formatearMonto(prod.precio) }}</span>
                      <span v-if="prod.esFraccionable" class="badge bg-info text-dark ms-1" style="font-size: 0.6rem;">
                        {{ prod.unidadMedida || 'Frac.' }}
                      </span>
                      <span v-if="prod.variantes && prod.variantes.length > 0" class="badge bg-light text-dark border ms-1" style="font-size: 0.6rem;">
                        {{ prod.variantes.length }} variantes
                      </span>
                      <span class="ms-2" :class="prod.stock <= 3 ? 'text-danger fw-bold' : 'text-muted'">
                        Stock: {{ prod.stock }}
                      </span>
                    </small>
                  </div>
                  <button
                    @click="agregarItem(prod)"
                    class="btn btn-sm btn-tenant"
                    :disabled="prod.stock <= 0 || yaAgregado(prod._id)"
                  >
                    <i class="bi" :class="yaAgregado(prod._id) ? 'bi-check-lg' : 'bi-plus-lg'"></i>
                  </button>
                </div>
              </div>

              <!-- Resultados de busqueda directa sin resultados -->
              <div v-else-if="busquedaProducto.length >= 2 && resultadosBusqueda.length === 0 && !buscandoDirecto" class="text-center py-3 text-muted">
                <i class="bi bi-search me-2"></i>No se encontraron productos con "{{ busquedaProducto }}"
              </div>

              <!-- Lista de productos por categoría (cuando no se busca) -->
              <div v-else-if="busquedaProducto.length < 2 && productosFiltrados.length > 0"
                class="list-group list-group-flush" style="max-height: 350px; overflow-y: auto;">
                <div
                  v-for="prod in productosFiltrados"
                  :key="prod._id"
                  class="list-group-item d-flex justify-content-between align-items-center hover-item"
                >
                  <div>
                    <strong>{{ prod.nombre }}</strong>
                    <small class="text-muted d-block">
                      <span v-if="prod.categoria?.nombre" class="fw-semibold">{{ prod.categoria.nombre }}</span>
                      <span v-if="prod.categoria?.nombre && prod.descripcion"> — </span>
                      <span v-if="prod.descripcion">{{ prod.descripcion }}</span>
                    </small>
                    <small>
                      <span class="text-success fw-bold">${{ formatearMonto(prod.precio) }}</span>
                      <span class="ms-2" :class="prod.stock <= 3 ? 'text-danger fw-bold' : 'text-muted'">
                        Stock: {{ prod.stock }}
                      </span>
                    </small>
                  </div>
                  <button
                    @click="agregarItem(prod)"
                    class="btn btn-sm btn-tenant"
                    :disabled="prod.stock <= 0 || yaAgregado(prod._id)"
                  >
                    <i class="bi" :class="yaAgregado(prod._id) ? 'bi-check-lg' : 'bi-plus-lg'"></i>
                  </button>
                </div>
              </div>

              <div v-else-if="busquedaProducto.length < 2 && !categoriaSeleccionada" class="text-center py-4 text-muted">
                <i class="bi bi-hand-index display-4 d-block mb-2 text-tenant"></i>
                <p class="mb-0">Buscá un producto por nombre o elegí una categoría</p>
              </div>

              <div v-else-if="busquedaProducto.length < 2 && categoriaSeleccionada && productosFiltrados.length === 0" class="text-center py-3 text-muted">
                <i class="bi bi-inbox me-2"></i>No hay productos en esta categoría
              </div>
            </div>
          </div>

          <!-- ─── Servicios / Mano de obra ─── -->
          <div class="card border-0 shadow-sm mt-3">
            <div class="card-header bg-white">
              <h5 class="mb-0"><i class="bi bi-wrench me-2 text-tenant"></i>Servicios / Mano de obra</h5>
            </div>
            <div class="card-body">
              <div class="d-flex flex-wrap gap-2 mb-3">
                <button
                  v-for="s in serviciosRapidos"
                  :key="s.nombre"
                  type="button"
                  class="btn btn-sm btn-outline-secondary"
                  @click="agregarServicio(s)"
                >
                  <i class="bi bi-wrench me-1"></i>{{ s.nombre }}
                  <span class="text-success ms-1">${{ formatearMonto(s.precio) }}</span>
                </button>
              </div>
              <div class="input-group input-group-sm">
                <input
                  v-model="servicioManual.descripcion"
                  type="text"
                  class="form-control"
                  placeholder="Descripción del servicio..."
                />
                <input
                  v-model.number="servicioManual.precio"
                  type="number"
                  class="form-control"
                  style="max-width: 110px;"
                  placeholder="Precio"
                  min="0"
                />
                <button class="btn btn-tenant" type="button" @click="agregarServicioManual">
                  <i class="bi bi-plus-lg"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Columna derecha: Carrito / resumen -->
        <div class="col-12 col-lg-5">
          <div class="card border-0 shadow-sm sticky-top" style="top: 90px;">
            <div class="card-header bg-white d-flex justify-content-between align-items-center" style="border-bottom: 3px solid var(--primary-color);">
              <h5 class="mb-0"><i class="bi bi-bag-check me-2 text-tenant"></i>Resumen de venta</h5>
              <span class="badge badge-tenant">{{ items.length }} item/s</span>
            </div>
            <div class="card-body">
              <!-- Sin items -->
              <div v-if="items.length === 0" class="text-center py-4 text-muted">
                <i class="bi bi-cart3 display-4"></i>
                <p class="mt-2">Agrega productos para armar la venta</p>
              </div>

              <!-- Items del carrito -->
              <div v-else>
                <div v-for="(item, idx) in items" :key="idx" class="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom">
                  <div class="flex-grow-1">
                    <div class="d-flex align-items-center gap-1">
                      <i v-if="item.esServicio" class="bi bi-wrench text-warning" style="font-size: 0.85rem;"></i>
                      <strong>{{ item.nombre }}</strong>
                    </div>
                    <small v-if="!item.esServicio && (item.categoriaNombre || item.descripcion)" class="text-muted d-block lh-sm mb-1">
                      <span v-if="item.categoriaNombre" class="fw-semibold">{{ item.categoriaNombre }}</span>
                      <span v-if="item.categoriaNombre && item.descripcion"> — </span>
                      <span v-if="item.descripcion">{{ item.descripcion }}</span>
                    </small>
                    <small class="text-muted d-block">
                      ${{ formatearMonto(item.precio) }} c/u
                      <span v-if="item.esFraccionable" class="text-info">(por {{ item.unidadMedida || 'unidad' }})</span>
                      <span v-if="item.esServicio" class="badge bg-warning text-dark ms-1" style="font-size: 0.6rem;">servicio</span>
                    </small>
                  </div>
                  <div class="d-flex align-items-center gap-1">
                    <button @click="cambiarCantidad(idx, -1)" class="btn btn-sm btn-outline-secondary" :disabled="item.cantidad <= (item.esFraccionable ? 0.1 : 1)">
                      <i class="bi bi-dash"></i>
                    </button>
                    <input
                      v-model.number="item.cantidad"
                      type="number"
                      class="form-control form-control-sm text-center"
                      style="width: 65px;"
                      :min="item.esFraccionable ? 0.1 : 1"
                      :max="item.esServicio ? 99 : item.stockDisponible"
                      :step="item.esFraccionable ? 0.1 : 1"
                      @input="validarCantidad(idx)"
                    />
                    <button @click="cambiarCantidad(idx, 1)" class="btn btn-sm btn-outline-secondary" :disabled="!item.esServicio && item.cantidad >= item.stockDisponible">
                      <i class="bi bi-plus"></i>
                    </button>
                  </div>
                  <div class="text-end" style="min-width: 80px;">
                    <strong>${{ formatearMonto(item.precio * item.cantidad) }}</strong>
                  </div>
                  <button @click="quitarItem(idx)" class="btn btn-sm btn-outline-danger">
                    <i class="bi bi-x"></i>
                  </button>
                </div>

                <!-- Total -->
                <div class="d-flex justify-content-between align-items-center py-2 border-top">
                  <h5 class="fw-bold mb-0">Total</h5>
                  <h4 class="fw-bold mb-0 text-tenant">${{ formatearMonto(totalVenta) }}</h4>
                </div>
              </div>

              <!-- Tipo de pago: Efectivo vs Cuenta Corriente -->
              <div class="mt-4" v-if="items.length > 0">
                <label class="form-label fw-bold">
                  <i class="bi bi-wallet2 me-1"></i>Forma de pago
                </label>
                <div class="row g-2">
                  <!-- Efectivo / Tarjeta -->
                  <div class="col-6">
                    <div
                      @click="tipoPago = 'efectivo'"
                      :class="['rounded-3 p-3 border-2 border cursor-pointer', tipoPago === 'efectivo' ? 'border-success bg-success bg-opacity-10' : 'border-light bg-light']"
                      style="cursor: pointer;"
                    >
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <i class="bi bi-cash-coin fs-4" :class="tipoPago === 'efectivo' ? 'text-success' : 'text-muted'"></i>
                        <span class="fw-bold" :class="tipoPago === 'efectivo' ? 'text-success' : 'text-muted'">Efectivo / Tarjeta</span>
                      </div>
                      <small class="text-muted">Paga en el momento. Se registra como cobrado.</small>
                      <div v-if="tipoPago === 'efectivo'" class="mt-2">
                        <span class="badge bg-success"><i class="bi bi-check-circle me-1"></i>Seleccionado</span>
                      </div>
                    </div>
                  </div>
                  <!-- Cuenta Corriente -->
                  <div class="col-6">
                    <div
                      @click="tipoPago = 'cuenta_corriente'"
                      :class="['rounded-3 p-3 border-2 border cursor-pointer', tipoPago === 'cuenta_corriente' ? 'border-warning bg-warning bg-opacity-10' : 'border-light bg-light']"
                      style="cursor: pointer;"
                    >
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <i class="bi bi-clock-history fs-4" :class="tipoPago === 'cuenta_corriente' ? 'text-warning' : 'text-muted'"></i>
                        <span class="fw-bold" :class="tipoPago === 'cuenta_corriente' ? 'text-warning' : 'text-muted'">Cuenta Corriente</span>
                      </div>
                      <small class="text-muted">Anota a cuenta. Paga después.</small>
                      <div v-if="tipoPago === 'cuenta_corriente'" class="mt-2">
                        <span class="badge bg-warning text-dark"><i class="bi bi-clock me-1"></i>A confirmar</span>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Aviso cuenta corriente -->
                <div v-if="tipoPago === 'cuenta_corriente'" class="alert alert-warning mt-2 py-2 mb-0">
                  <i class="bi bi-info-circle me-1"></i>
                  <strong>Cuenta corriente:</strong> esta venta quedará como deuda pendiente hasta que el cliente pague.
                </div>
              </div>

              <!-- Cantidad de cuotas -->
              <div class="mt-4" v-if="items.length > 0">
                <label class="form-label fw-bold">
                  <i class="bi bi-calendar3 me-1"></i>Cantidad de cuotas
                </label>
                <div class="d-flex gap-2 flex-wrap">
                  <button
                    v-for="n in opcionesCuotas"
                    :key="n"
                    :class="cantidadCuotas === n ? 'btn active-tenant' : 'btn btn-outline-secondary'"
                    @click="cantidadCuotas = n"
                  >
                    {{ n === 1 ? 'Contado' : n + ' cuotas' }}
                  </button>
                </div>
                <div v-if="cantidadCuotas > 1" class="mt-2 text-muted">
                  <i class="bi bi-info-circle me-1"></i>
                  {{ cantidadCuotas }} cuota/s de <strong>${{ formatearMonto(totalVenta / cantidadCuotas) }}</strong>
                </div>
              </div>

              <!-- Boton confirmar -->
              <button
                v-if="items.length > 0"
                @click="confirmarVenta"
                class="btn btn-lg text-white w-100 mt-4 shadow"
                :style="tipoPago === 'cuenta_corriente' ? 'background-color: var(--primary-color);' : 'background-color: #2e7d32;'"
                :disabled="creando"
              >
                <span v-if="creando" class="spinner-border spinner-border-sm me-2"></span>
                <template v-else>
                  <i v-if="tipoPago === 'efectivo'" class="bi bi-cash-coin me-2"></i>
                  <i v-else class="bi bi-clock-history me-2"></i>
                </template>
                {{ tipoPago === 'efectivo' ? 'Confirmar Venta (Cobrado)' : 'Anotar a Cuenta Corriente' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Modal selección de variante -->
    <div v-if="productoVarianteModal" class="modal-overlay">
      <div class="modal-box" style="max-width: 500px;">
        <h5 class="fw-bold mb-3">
          <i class="bi bi-grid-3x3 me-2 text-info"></i>Elegí variante: {{ productoVarianteModal.nombre }}
        </h5>
        <div class="list-group">
          <button
            v-for="v in productoVarianteModal.variantes"
            :key="v.id"
            class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
            :disabled="v.stock <= 0"
            @click="agregarConVariante(productoVarianteModal, v)"
          >
            <span>
              <strong>{{ [v.talle, v.color].filter(Boolean).join(' / ') }}</strong>
              <small v-if="v.genero" class="text-muted ms-1">({{ v.genero }})</small>
            </span>
            <span class="badge" :class="v.stock > 0 ? 'bg-success' : 'bg-danger'">
              Stock: {{ v.stock }}
            </span>
          </button>
        </div>
        <div class="text-end mt-3">
          <button @click="productoVarianteModal = null" class="btn btn-outline-secondary">Cancelar</button>
        </div>
      </div>
    </div>

    <!-- Modal de exito -->
    <div v-if="ventaExitosa" class="modal-overlay">
      <div class="modal-box text-center">
        <i class="bi bi-check-circle display-3 text-success"></i>
        <h4 class="fw-bold mt-3">Venta registrada!</h4>
        <p class="text-muted">
          Total: <strong>${{ formatearMonto(ventaExitosa.total) }}</strong>
          <span v-if="ventaExitosa.cantidadCuotas > 1">
            en {{ ventaExitosa.cantidadCuotas }} cuotas
          </span>
        </p>
        <div class="mb-3">
          <span v-if="ventaExitosa.tipoPago === 'cuenta_corriente'" class="badge bg-warning text-dark fs-6 px-3 py-2">
            <i class="bi bi-clock-history me-1"></i>Cuenta Corriente — pendiente de pago
          </span>
          <span v-else class="badge bg-success fs-6 px-3 py-2">
            <i class="bi bi-cash-coin me-1"></i>Cobrado — pago registrado
          </span>
        </div>
        <div class="d-flex gap-2 justify-content-center mt-3">
          <button @click="otraVenta" class="btn btn-outline-primary">
            <i class="bi bi-plus-lg me-2"></i>Otra venta
          </button>
          <button @click="irAlDetalle" class="btn btn-tenant">
            <i class="bi bi-person me-2"></i>Ver cliente
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { obtenerClientePorId } from '@/services/clienteService';
import { obtenerCategorias } from '@/services/categoriaService';
import { obtenerProductosPorCategoria, buscarGlobal } from '@/services/productoService';
import { crearVenta } from '@/services/ventaService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';
import { useTenant } from '@/composables/useTenant';
import appSpinner from '@/components/appSpinner.vue';
import BarcodeScanner from '@/components/BarcodeScanner.vue';

export default {
  name: 'NuevaVentaView',
  components: { appSpinner, BarcodeScanner },

  setup() {
    const route = useRoute();
    const router = useRouter();
    const auth = useAuth();
    const tenant = useTenant();
    const clienteId = ref(route.params.id);

    // Servicios rápidos desde tenant config
    const serviciosRapidos = computed(() =>
      tenant.preciosServicios?.length
        ? tenant.preciosServicios
        : [
          { nombre: 'Cambio de aceite', precio: 5000 },
          { nombre: 'Cambio de filtro', precio: 3000 },
          { nombre: 'Alineación y balanceo', precio: 4000 },
        ]
    );
    const servicioManual = ref({ descripcion: '', precio: '' });

    // Estado
    const cliente = ref(null);
    const categorias = ref([]);
    const productosCategoria = ref([]);
    const cargandoInicial = ref(true);
    const cargandoProductos = ref(false);
    const creando = ref(false);
    const buscandoDirecto = ref(false);

    const categoriaSeleccionada = ref('');
    const busquedaProducto = ref('');
    const resultadosBusqueda = ref([]);
    const items = ref([]);
    const cantidadCuotas = ref(1);
    const opcionesCuotas = [1, 2, 3, 4, 6, 12];
    const tipoPago = ref('efectivo');
    const ventaExitosa = ref(null);

    let debounceTimer = null;

    // Carga inicial
    onMounted(async () => {
      try {
        const [clienteRes, categoriasRes] = await Promise.all([
          obtenerClientePorId(clienteId.value),
          obtenerCategorias(),
        ]);
        cliente.value = clienteRes.data;
        categorias.value = categoriasRes.data;
      } catch (err) {
        console.error('Error cargando datos:', err);
      } finally {
        cargandoInicial.value = false;
      }
    });

    // Búsqueda directa de productos (sin necesidad de seleccionar categoría)
    const buscarProductoDirecto = () => {
      clearTimeout(debounceTimer);
      if (busquedaProducto.value.length < 2) {
        resultadosBusqueda.value = [];
        return;
      }
      buscandoDirecto.value = true;
      debounceTimer = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaProducto.value);
          resultadosBusqueda.value = data.productos || [];
        } catch (err) {
          console.error('Error buscando productos:', err);
        } finally {
          buscandoDirecto.value = false;
        }
      }, 300);
    };

    // Escaneo de código de barras
    // pendingScanProducts guarda la Promise del lookup iniciado dentro del scanner,
    // así onBarcodeDetected reutiliza el resultado sin hacer una segunda petición.
    let pendingScanProducts = null;

    const scannerLookupFn = async (code) => {
      const promise = buscarGlobal(code).then(({ data }) => data.productos || []);
      pendingScanProducts = promise;
      const prods = await promise;
      if (prods.length === 0) return null;
      return { nombre: prods[0].nombre, stock: prods[0].stock, precio: prods[0].precio, count: prods.length };
    };

    const onBarcodeDetected = async (code) => {
      busquedaProducto.value = code;
      buscandoDirecto.value = true;
      try {
        let prods;
        if (pendingScanProducts !== null) {
          prods = await pendingScanProducts;
          pendingScanProducts = null;
        } else {
          const { data } = await buscarGlobal(code);
          prods = data.productos || [];
        }
        resultadosBusqueda.value = prods;
        if (prods.length === 1 && !yaAgregado(prods[0]._id)) {
          agregarItem(prods[0]);
        }
        registrarActividad({ accion: 'escaneo', detalle: `Código: ${code}`, usuario: auth.nombreUsuario.value, rol: auth.rol.value }).catch(e => console.error('[Actividad] Error al registrar escaneo:', e));
      } catch (err) {
        console.error('Error buscando por código de barras:', err);
      } finally {
        buscandoDirecto.value = false;
      }
    };

    // Cargar productos de una categoria
    const cargarProductos = async () => {
      if (!categoriaSeleccionada.value) {
        productosCategoria.value = [];
        return;
      }
      cargandoProductos.value = true;
      try {
        const { data } = await obtenerProductosPorCategoria(categoriaSeleccionada.value, 1, 200);
        productosCategoria.value = data.productos || [];
      } catch (err) {
        console.error('Error cargando productos:', err);
      } finally {
        cargandoProductos.value = false;
      }
    };

    // Filtrar productos por busqueda dentro de categoría
    const productosFiltrados = computed(() => {
      return productosCategoria.value;
    });

    // Total
    const totalVenta = computed(() =>
      items.value.reduce((sum, item) => sum + item.precio * item.cantidad, 0)
    );

    // Agregar item al carrito
    const agregarItem = (prod) => {
      // Si tiene variantes, mostrar selector
      if (prod.variantes && prod.variantes.length > 0) {
        productoVarianteModal.value = prod;
        return;
      }
      if (yaAgregado(prod._id)) return;
      const esFrac = prod.esFraccionable;
      items.value.push({
        productoId: prod._id,
        nombre: prod.nombre,
        categoriaNombre: prod.categoria?.nombre || '',
        descripcion: prod.descripcion || '',
        precio: esFrac ? (prod.precioVentaUnitario || prod.precio) : prod.precio,
        cantidad: esFrac ? 1 : 1,
        stockDisponible: esFrac ? (prod.stockDecimal ?? prod.stock) : prod.stock,
        esFraccionable: esFrac || false,
        unidadMedida: prod.unidadMedida || '',
      });
    };

    // Variantes modal
    const productoVarianteModal = ref(null);
    const agregarConVariante = (prod, variante) => {
      const key = `${prod._id}-${variante.id}`;
      if (items.value.some(i => i._varKey === key)) return;
      items.value.push({
        productoId: prod._id,
        varianteId: variante.id,
        _varKey: key,
        nombre: `${prod.nombre} — ${[variante.talle, variante.color].filter(Boolean).join(' / ')}`,
        categoriaNombre: prod.categoria?.nombre || '',
        descripcion: prod.descripcion || '',
        precio: prod.precio,
        cantidad: 1,
        stockDisponible: variante.stock,
      });
      productoVarianteModal.value = null;
    };

    const yaAgregado = (productoId) =>
      items.value.some((i) => i.productoId === productoId && !i.varianteId);

    // Agregar servicio de mano de obra
    const agregarServicio = (s) => {
      const existing = items.value.find(i => i.esServicio && i.descripcionServicio === s.nombre);
      if (existing) { existing.cantidad++; return; }
      items.value.push({
        esServicio: true,
        descripcionServicio: s.nombre,
        nombre: s.nombre,
        precio: s.precio,
        cantidad: 1,
        stockDisponible: 99,
      });
    };

    const agregarServicioManual = () => {
      const desc = servicioManual.value.descripcion.trim();
      const precio = Number(servicioManual.value.precio);
      if (!desc || !precio || precio <= 0) return;
      items.value.push({
        esServicio: true,
        descripcionServicio: desc,
        nombre: desc,
        precio,
        cantidad: 1,
        stockDisponible: 99,
      });
      servicioManual.value = { descripcion: '', precio: '' };
    };

    // Cambiar cantidad
    const cambiarCantidad = (idx, delta) => {
      const item = items.value[idx];
      const step = item.esFraccionable ? 0.5 : 1;
      const nuevaCant = Number((item.cantidad + delta * step).toFixed(2));
      const min = item.esFraccionable ? 0.1 : 1;
      const max = item.esServicio ? 99 : item.stockDisponible;
      if (nuevaCant >= min && nuevaCant <= max) {
        item.cantidad = nuevaCant;
      }
    };

    const validarCantidad = (idx) => {
      const item = items.value[idx];
      const min = item.esFraccionable ? 0.1 : 1;
      if (!item.cantidad || item.cantidad < min) item.cantidad = min;
      if (!item.esServicio && item.cantidad > item.stockDisponible) item.cantidad = item.stockDisponible;
    };

    // Quitar item
    const quitarItem = (idx) => items.value.splice(idx, 1);

    // Confirmar venta
    const confirmarVenta = async () => {
      if (items.value.length === 0) return;

      const total = totalVenta.value;
      const cuotas = cantidadCuotas.value;
      let msg = `Confirmar venta por $${formatearMonto(total)}`;
      if (cuotas > 1) msg += ` en ${cuotas} cuotas de $${formatearMonto(total / cuotas)}`;
      if (tipoPago.value === 'cuenta_corriente') msg += '\n⚠️ Se anotará a CUENTA CORRIENTE (pendiente de pago)';
      else msg += '\n✅ Pago inmediato (efectivo/tarjeta)';

      if (!window.confirm(msg)) return;

      creando.value = true;
      try {
        const productItems = items.value.filter(i => !i.esServicio);
        const servicioItems = items.value.filter(i => i.esServicio);
        const body = {
          clienteId: parseInt(clienteId.value),
          cantidadCuotas: cuotas,
          tipoPago: tipoPago.value,
          items: productItems.map((i) => ({
            productoId: i.productoId,
            cantidad: i.esFraccionable ? Math.ceil(i.cantidad) : i.cantidad,
            ...(i.varianteId ? { varianteId: i.varianteId } : {}),
            ...(i.esFraccionable ? { cantidadDecimal: i.cantidad } : {}),
          })),
          servicios: servicioItems.map(i => ({
            descripcion: i.descripcionServicio,
            precio: i.precio,
            cantidad: i.cantidad,
          })),
        };
        const { data } = await crearVenta(body);
        ventaExitosa.value = data;
        // Registrar actividad
        registrarActividad({
          accion: 'venta',
          detalle: `Venta $${formatearMonto(total)} a cliente #${clienteId.value} (${items.value.length} items, ${tipoPago.value})`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value,
        }).catch(e => console.error('[Actividad] Error al registrar venta:', e));
      } catch (err) {
        console.error('Error al crear venta:', err);
        const msg = err.response?.data?.error || 'No se pudo crear la venta.';
        alert(msg);
      } finally {
        creando.value = false;
      }
    };

    // Post-venta
    const otraVenta = () => {
      ventaExitosa.value = null;
      items.value = [];
      cantidadCuotas.value = 1;
      tipoPago.value = 'efectivo';
      busquedaProducto.value = '';
      resultadosBusqueda.value = [];
      if (categoriaSeleccionada.value) cargarProductos();
    };

    const irAlDetalle = () => {
      router.push({ name: 'clienteDetalle', params: { id: clienteId.value } });
    };

    const volver = () => {
      router.push({ name: 'clienteDetalle', params: { id: clienteId.value } });
    };

    // Helpers
    const formatearMonto = (monto) =>
      Number(monto || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    return {
      cliente, categorias, productosCategoria,
      cargandoInicial, cargandoProductos, creando,
      buscandoDirecto, resultadosBusqueda,
      categoriaSeleccionada, busquedaProducto,
      items, cantidadCuotas, opcionesCuotas,
      ventaExitosa, productosFiltrados, totalVenta,
      tipoPago,
      serviciosRapidos, servicioManual,
      cargarProductos, buscarProductoDirecto, scannerLookupFn, onBarcodeDetected,
      agregarItem, yaAgregado, agregarServicio, agregarServicioManual,
      productoVarianteModal, agregarConVariante,
      cambiarCantidad, validarCantidad, quitarItem,
      confirmarVenta, otraVenta, irAlDetalle, volver,
      formatearMonto,
    };
  },
};
</script>

<style scoped>
.hover-item {
  transition: background-color 0.1s;
}
.hover-item:hover {
  background-color: #fff8e1;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}
.modal-box {
  background: white;
  padding: 32px;
  border-radius: 16px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}
</style>
