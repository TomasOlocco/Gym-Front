<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex align-items-center gap-3 mb-4">
      <button @click="volver" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left"></i>
      </button>
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-clipboard-data me-2"></i>Orden de Trabajo #{{ ordenId }}
        </h1>
        <small v-if="orden" class="text-muted">
          Creada: {{ formatFecha(orden.creadaEn) }}
          <span class="badge ms-2" :class="badgeEstado(orden.estado)">{{ orden.estado }}</span>
        </small>
      </div>
    </div>

    <appSpinner v-if="cargando">Cargando orden...</appSpinner>

    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <template v-else-if="orden">
      <!-- Info del cliente y vehículo -->
      <div class="row g-3 mb-4">
        <div class="col-12 col-md-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <h6 class="fw-bold text-muted mb-2"><i class="bi bi-person me-1"></i>Cliente</h6>
              <p class="mb-1 fw-bold">{{ orden.clienteNombre }}</p>
              <small v-if="orden.turno" class="text-muted">
                Turno: {{ new Date(orden.turno.fecha).toLocaleString('es-AR') }}
              </small>
            </div>
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <h6 class="fw-bold text-muted mb-2"><i class="bi bi-truck me-1"></i>Vehículo</h6>
              <template v-if="orden.vehiculo">
                <p class="mb-1 fw-bold">{{ orden.vehiculo.patente }}</p>
                <small class="text-muted">{{ orden.vehiculo.marca }} {{ orden.vehiculo.modelo }} {{ orden.vehiculo.anio || '' }}</small>
                <div class="mt-1">
                  <label class="form-label small fw-semibold mb-0">Km actual</label>
                  <input type="number" v-model.number="kmActual" class="form-control form-control-sm" style="max-width: 150px;" />
                </div>
              </template>
              <span v-else class="text-muted">Sin vehículo asociado</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Items de trabajo -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold"><i class="bi bi-list-check me-2 text-tenant"></i>Items / Productos</h5>
          <button @click="agregarItemManual" class="btn btn-sm btn-outline-primary" :disabled="orden.estado === 'completada'">
            <i class="bi bi-plus-lg me-1"></i>Servicio manual
          </button>
        </div>
        <div class="card-body">
          <div v-if="orden.estado !== 'completada'" class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <label class="form-label fw-bold mb-0">Buscador de repuestos del local</label>
              <BarcodeScanner
                btn-text="Escanear"
                btn-class="btn-sm btn-outline-secondary"
                :lookupFn="scannerLookupFn"
                @detected="onBarcodeDetected"
              />
            </div>
            <div class="input-group" style="box-shadow: 0 1px 4px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden;">
              <span class="input-group-text bg-white border-0"><i class="bi bi-search text-tenant"></i></span>
              <input
                v-model="busquedaProducto"
                type="search"
                class="form-control border-0"
                placeholder="Escribí el nombre o código del repuesto..."
                @input="buscarProductoDirecto"
                autocomplete="off"
              />
            </div>
            <!-- Spinner -->
            <div v-if="buscandoDirecto" class="text-center py-2">
              <div class="spinner-border spinner-border-sm text-tenant"></div>
              <small class="ms-2 text-muted">Buscando...</small>
            </div>
            <!-- Resultados -->
            <div v-else-if="busquedaProducto.length >= 2 && resultadosBusqueda.length > 0" class="list-group mt-2 shadow-sm" style="max-height: 200px; overflow-y: auto;">
              <button
                v-for="prod in resultadosBusqueda"
                :key="prod._id"
                class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-2 hover-item"
                @click="seleccionarProducto(prod)"
                :disabled="prod.stock <= 0"
              >
                <div>
                  <strong>{{ prod.nombre }}</strong>
                  <small v-if="prod.categoria?.nombre || prod.descripcion" class="text-muted d-block lh-sm mb-1">
                    <span v-if="prod.categoria?.nombre" class="fw-semibold">{{ prod.categoria.nombre }}</span>
                    <span v-if="prod.categoria?.nombre && prod.descripcion"> — </span>
                    <span v-if="prod.descripcion">{{ prod.descripcion }}</span>
                  </small>
                  <small>
                    <span class="text-success fw-bold">${{ formatMonto(prod.precio) }}</span>
                    <span class="ms-2" :class="prod.stock <= 0 ? 'text-danger fw-bold' : 'text-muted'">Stock: {{ prod.stock }}</span>
                    <span v-if="prod.esFraccionable" class="badge bg-info text-dark ms-1" style="font-size: 0.6rem;">{{ prod.unidadMedida || 'Frac.' }}</span>
                  </small>
                </div>
                <i class="bi bi-plus-lg text-tenant"></i>
              </button>
            </div>
            <div v-else-if="busquedaProducto.length >= 2 && resultadosBusqueda.length === 0" class="text-center py-2 text-muted">
              <small>No se encontraron productos con "{{ busquedaProducto }}"</small>
            </div>
          </div>

          <div v-if="itemsOrden.length === 0" class="text-center py-3 text-muted">
            <i class="bi bi-inbox display-4 d-block mb-2"></i>
            <p>Agregá productos o servicios a esta orden</p>
          </div>
          <div v-else class="table-responsive">
            <table class="table table-sm align-middle">
              <thead class="table-light">
                <tr>
                  <th>Descripción</th>
                  <th class="text-center" style="width: 80px;">Cant.</th>
                  <th class="text-end" style="width: 120px;">Precio</th>
                  <th class="text-end" style="width: 110px;">Subtotal</th>
                  <th style="width: 50px;"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in itemsOrden" :key="idx">
                  <td>
                    <input
                      v-model="item.descripcion"
                      type="text"
                      class="form-control form-control-sm"
                      placeholder="Producto o servicio"
                      :disabled="orden.estado === 'completada'"
                    />
                    <small v-if="item.productoId" class="text-success">
                      <i class="bi bi-box me-1"></i>Producto #{{ item.productoId }}
                    </small>
                  </td>
                  <td>
                    <input
                      v-model.number="item.cantidad"
                      type="number"
                      class="form-control form-control-sm text-center"
                      :min="item.esFraccionable ? 0.01 : 1"
                      :step="item.esFraccionable ? 0.01 : 1"
                      :disabled="orden.estado === 'completada'"
                    />
                  </td>
                  <td>
                    <input
                      v-model.number="item.precio"
                      type="number"
                      class="form-control form-control-sm text-end"
                      min="0"
                      step="0.01"
                      :disabled="orden.estado === 'completada'"
                    />
                  </td>
                  <td class="text-end fw-bold">
                    ${{ formatMonto((item.cantidad || 0) * (item.precio || 0)) }}
                  </td>
                  <td>
                    <button v-if="orden.estado !== 'completada'" @click="quitarItem(idx)" class="btn btn-sm btn-outline-danger">
                      <i class="bi bi-x"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mano de obra + totales -->
          <div class="row mt-3">
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Mano de obra</label>
              <div class="input-group">
                <span class="input-group-text">$</span>
                <input v-model.number="manoObra" type="number" class="form-control" min="0" step="0.01" :disabled="orden.estado === 'completada'" />
              </div>
            </div>
            <div class="col-12 col-md-6 d-flex flex-column justify-content-end">
              <div class="text-end">
                <small class="text-muted d-block">Subtotal items: ${{ formatMonto(subtotalItems) }}</small>
                <small class="text-muted d-block">Mano de obra: ${{ formatMonto(manoObra) }}</small>
                <h4 class="fw-bold text-tenant mt-1">Total: ${{ formatMonto(totalOrden) }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Acciones -->
      <div class="d-flex flex-wrap gap-2 justify-content-end">
        <ImprimirEtiqueta 
          tipo="ficha_trabajo" 
          :datos="datosFicha" 
          variant="outline-secondary"
        >
          <i class="bi bi-printer me-1"></i>Imprimir Ficha
        </ImprimirEtiqueta>
        <button v-if="orden.estado !== 'completada'" @click="guardarOrden" class="btn btn-outline-primary" :disabled="guardando">
          <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-save me-1"></i>Guardar cambios
        </button>
        <button v-if="orden.estado !== 'completada'" @click="finalizarOrden" class="btn btn-success" :disabled="finalizando">
          <span v-if="finalizando" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-check-circle me-1"></i>Finalizar y descontar stock
        </button>
      </div>
    </template>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { obtenerOrden, actualizarOrden, finalizarOrden as apiFinalizarOrden } from '@/services/ordenService';
import { buscarGlobal } from '@/services/productoService';
import appSpinner from '@/components/appSpinner.vue';
import BarcodeScanner from '@/components/BarcodeScanner.vue';
import ImprimirEtiqueta from '@/components/ImprimirEtiqueta.vue';

export default {
  name: 'OrdenTrabajoView',
  components: { appSpinner, BarcodeScanner, ImprimirEtiqueta },

  setup() {
    const route = useRoute();
    const router = useRouter();
    const ordenId = route.params.id;

    const orden = ref(null);
    const cargando = ref(false);
    const guardando = ref(false);
    const finalizando = ref(false);
    const error = ref('');

    const busquedaProducto = ref('');
    const resultadosBusqueda = ref([]);
    const buscandoDirecto = ref(false);
    let debounceTimer = null;

    const itemsOrden = ref([]);
    const manoObra = ref(0);
    const kmActual = ref(null);

    const cargar = async () => {
      cargando.value = true;
      error.value = '';
      try {
        const { data } = await obtenerOrden(ordenId);
        orden.value = data;
        itemsOrden.value = Array.isArray(data.items) ? [...data.items] : [];
        manoObra.value = data.totalManoObra || 0;
        kmActual.value = data.vehiculo?.km || null;
      } catch (e) {
        error.value = 'No se pudo cargar la orden.';
      } finally {
        cargando.value = false;
      }
    };

    const subtotalItems = computed(() =>
      itemsOrden.value.reduce((sum, i) => sum + (i.cantidad || 0) * (i.precio || 0), 0)
    );

    const totalOrden = computed(() => subtotalItems.value + (manoObra.value || 0));

    const datosFicha = computed(() => {
      if (!orden.value) return {};
      return {
        cliente: orden.value.clienteNombre,
        vehiculo: orden.value.vehiculo ? `${orden.value.vehiculo.marca || ''} ${orden.value.vehiculo.modelo || ''}`.trim() : '',
        patente: orden.value.vehiculo?.patente || '',
        km: kmActual.value || orden.value.vehiculo?.km || '',
        items: itemsOrden.value.map(i => ({
          nombre: i.descripcion,
          cantidad: i.cantidad,
          subtotal: formatMonto((i.cantidad || 0) * (i.precio || 0))
        })).concat(manoObra.value > 0 ? [{ nombre: 'Mano de obra', cantidad: 1, subtotal: formatMonto(manoObra.value) }] : []),
        observaciones: orden.value.turno?.descripcion || orden.value.turno?.notas || ''
      };
    });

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
        if (prods.length === 1 && prods[0].stock > 0) {
          seleccionarProducto(prods[0]);
        }
      } catch (err) {
        console.error('Error buscando por código de barras:', err);
      } finally {
        buscandoDirecto.value = false;
      }
    };

    const seleccionarProducto = (prod) => {
      if (prod.stock <= 0) return;
      const esFrac = prod.esFraccionable;
      const categoriaStr = prod.categoria?.nombre ? ` (${prod.categoria.nombre})` : '';
      itemsOrden.value.push({
        productoId: prod._id,
        descripcion: prod.nombre + categoriaStr + (prod.descripcion ? ` - ${prod.descripcion}` : ''),
        cantidad: esFrac ? 1 : 1,
        precio: esFrac ? (prod.precioVentaUnitario || prod.precio) : prod.precio,
        esFraccionable: esFrac || false,
      });
      busquedaProducto.value = '';
      resultadosBusqueda.value = [];
    };

    const agregarItemManual = () => {
      itemsOrden.value.push({ descripcion: '', cantidad: 1, precio: 0, productoId: null, esFraccionable: false });
    };

    const quitarItem = (idx) => {
      itemsOrden.value.splice(idx, 1);
    };

    const guardarOrden = async () => {
      guardando.value = true;
      try {
        await actualizarOrden(ordenId, {
          items: itemsOrden.value,
          totalManoObra: manoObra.value,
          total: totalOrden.value,
        });
        alert('Orden guardada');
      } catch (e) {
        alert(e.response?.data?.error || 'Error al guardar');
      } finally {
        guardando.value = false;
      }
    };

    const finalizarOrden = async () => {
      if (!window.confirm('Finalizar la orden? Se descontará stock de los productos asociados.')) return;
      finalizando.value = true;
      try {
        await apiFinalizarOrden(ordenId, {
          items: itemsOrden.value,
          totalManoObra: manoObra.value,
          total: totalOrden.value,
          km: kmActual.value,
        });
        alert('Orden finalizada. Stock descontado.');
        await cargar();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al finalizar');
      } finally {
        finalizando.value = false;
      }
    };

    const badgeEstado = (estado) => ({
      'bg-warning text-dark': estado === 'abierta',
      'bg-primary': estado === 'en_proceso',
      'bg-success': estado === 'completada',
    });

    const formatFecha = (f) => f ? new Date(f).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    const formatMonto = (m) => Number(m || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
    const volver = () => router.back();

    onMounted(cargar);

    return {
      ordenId, orden, cargando, guardando, finalizando, error,
      itemsOrden, manoObra, kmActual,
      busquedaProducto, resultadosBusqueda, buscandoDirecto,
      subtotalItems, totalOrden, datosFicha,
      buscarProductoDirecto, scannerLookupFn, onBarcodeDetected, seleccionarProducto,
      agregarItemManual, quitarItem, guardarOrden, finalizarOrden,
      badgeEstado, formatFecha, formatMonto, volver,
    };
  },
};
</script>

<style scoped>
.hover-item {
  transition: background-color 0.1s;
}
.hover-item:hover {
  background-color: #f8f9fa;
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
</style>
