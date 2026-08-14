<template>
  <div class="container mt-4 pb-5">

    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-1 text-tenant">
          <i class="bi bi-clipboard2-check me-2"></i>Pedidos Pendientes
        </h1>
        <p class="text-muted mb-0">Seguimiento de pedidos a mayoristas</p>
      </div>
      <div class="d-flex gap-2">
        <button @click="abrirModalNuevoPedido" class="btn btn-primary btn-sm">
          <i class="bi bi-plus-lg me-1"></i>Nuevo Pedido
        </button>
        <button @click="cargarPedidos" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>
    </div>

    <!-- Spinner -->
    <div v-if="cargando" class="text-center my-5">
      <div class="spinner-border spinner-tenant" role="status"></div>
      <p class="text-muted mt-2">Cargando pedidos...</p>
    </div>

    <!-- Sin pedidos -->
    <div v-else-if="pedidos.length === 0" class="text-center py-5">
      <i class="bi bi-clipboard2-check display-1 d-block mb-3 text-muted"></i>
      <h5 class="text-muted fw-normal">No hay pedidos pendientes</h5>
      <p class="text-muted small mb-4">Podés crear un pedido con cualquier producto o ir a Bajo Stock para ver los que necesitan reposición.</p>
      <div class="d-flex gap-3 justify-content-center flex-wrap">
        <button @click="abrirModalNuevoPedido" class="btn btn-primary px-4">
          <i class="bi bi-plus-lg me-2"></i>Crear Pedido
        </button>
        <router-link to="/stock-bajo" class="btn btn-warning px-4">
          <i class="bi bi-exclamation-triangle me-2"></i>Ver Bajo Stock
        </router-link>
      </div>
    </div>

    <!-- ═══ Modal: Nuevo Pedido ═══ -->
    <Teleport to="body">
      <div v-if="modalNuevoPedido" class="modal fade show d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">
                <i class="bi bi-clipboard-plus me-2 text-primary"></i>Nuevo Pedido de Compra
              </h5>
              <button type="button" class="btn-close" @click="cerrarModalNuevoPedido"></button>
            </div>
            <div class="modal-body">
              <!-- Buscador de producto -->
              <div class="mb-3">
                <label class="form-label fw-semibold small">Buscar producto para agregar al pedido</label>
                <div class="input-group">
                  <span class="input-group-text"><i class="bi bi-search"></i></span>
                  <input
                    v-model="busquedaNuevoPedido"
                    type="text"
                    class="form-control"
                    placeholder="Escribí el nombre del producto..."
                    @input="buscarParaPedido"
                    autocomplete="off"
                  />
                  <button v-if="busquedaNuevoPedido" class="btn btn-outline-secondary" @click="busquedaNuevoPedido = ''; resultadosNuevoPedido = []">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
                <!-- Resultados -->
                <div v-if="resultadosNuevoPedido.length > 0" class="list-group mt-1 shadow-sm" style="max-height:220px;overflow-y:auto">
                  <button
                    v-for="p in resultadosNuevoPedido"
                    :key="p._id"
                    type="button"
                    class="list-group-item list-group-item-action py-2"
                    @click="agregarProductoNuevoPedido(p)"
                  >
                    <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                      <div class="flex-grow-1" style="min-width:0">
                        <strong class="d-block text-truncate">{{ p.nombre }}</strong>
                        <small class="text-muted">{{ p.descripcion || '' }}</small>
                      </div>
                      <div class="d-flex gap-1 flex-shrink-0">
                        <span class="badge" :class="p.stock <= umbralStock ? 'bg-warning text-dark' : 'bg-secondary'">Stock: {{ p.stock }}</span>
                        <span class="badge bg-primary">${{ p.precio }}</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <!-- Items del nuevo pedido -->
              <div v-if="itemsNuevoPedido.length > 0">
                <h6 class="fw-semibold mb-2"><i class="bi bi-list-check me-1"></i>Productos en este pedido</h6>
                <div class="table-responsive">
                  <table class="table table-sm align-middle mb-0">
                    <thead class="table-light">
                      <tr>
                        <th>Producto</th>
                        <th class="text-center" style="width:90px">Stock actual</th>
                        <th class="text-center" style="width:120px">Cantidad a pedir</th>
                        <th style="width:40px"></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, idx) in itemsNuevoPedido" :key="item.productoId">
                        <td><strong>{{ item.nombre }}</strong></td>
                        <td class="text-center">
                          <span class="badge" :class="item.stock <= umbralStock ? 'bg-warning text-dark' : 'bg-secondary'">{{ item.stock }}</span>
                        </td>
                        <td>
                          <input
                            v-model.number="item.cantidad"
                            type="number"
                            class="form-control form-control-sm text-center"
                            min="1"
                          />
                        </td>
                        <td>
                          <button class="btn btn-sm btn-link text-danger p-0" @click="quitarProductoNuevoPedido(idx)">
                            <i class="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-else class="text-center text-muted py-3">
                <i class="bi bi-search d-block fs-4 mb-1"></i>
                <small>Buscá productos para agregar al pedido</small>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="cerrarModalNuevoPedido">Cancelar</button>
              <button
                class="btn btn-primary"
                :disabled="itemsNuevoPedido.length === 0 || guardandoNuevoPedido"
                @click="guardarNuevoPedido"
              >
                <span v-if="guardandoNuevoPedido" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-save me-1"></i>
                Guardar pedido ({{ itemsNuevoPedido.length }} producto{{ itemsNuevoPedido.length !== 1 ? 's' : '' }})
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Lista de pedidos -->
    <div v-if="!cargando && pedidos.length > 0" class="d-flex flex-column gap-4">
      <div
        v-for="pedido in pedidos"
        :key="pedido.id"
        class="card border-0 shadow-sm rounded-3 overflow-hidden"
      >
        <!-- Header del pedido -->
        <div
          class="card-header d-flex justify-content-between align-items-center py-3 px-4"
          :style="pedido.estado === 'finalizado'
            ? 'background: linear-gradient(90deg, #e8f5e9, #f1f8e9);'
            : 'background: linear-gradient(90deg, #fff8e1, #fffde7);'"
        >
          <div class="d-flex align-items-center gap-3">
            <div
              class="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white"
              style="width:42px; height:42px; min-width:42px; font-size: 1rem;"
              :style="{ background: pedido.estado === 'finalizado' ? '#4caf50' : 'var(--primary-color)' }"
            >
              #{{ pedido.id }}
            </div>
            <div>
              <div class="fw-bold" style="font-size: 1rem;">{{ formatFecha(pedido.fecha) }}</div>
              <div class="d-flex align-items-center gap-2 mt-1">
                <span
                  class="badge rounded-pill"
                  :class="pedido.estado === 'pendiente' ? 'bg-warning text-dark' : 'bg-success'"
                >
                  <i class="bi me-1" :class="pedido.estado === 'pendiente' ? 'bi-clock' : 'bi-check-circle'"></i>
                  {{ pedido.estado === 'pendiente' ? 'Pendiente' : 'Finalizado' }}
                </span>
                <small class="text-muted">{{ pedido.items.length }} producto(s)</small>
              </div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-2">
            <!-- Progreso circular textual -->
            <div v-if="pedido.estado === 'pendiente'" class="text-center me-1 d-none d-md-block">
              <div class="fw-bold text-tenant" style="font-size: 1.4rem; line-height: 1;">
                {{ contarRecibidos(pedido) }}/{{ pedido.items.length }}
              </div>
              <small class="text-muted" style="font-size: 0.7rem;">recibidos</small>
            </div>

            <button
              v-if="pedido.estado === 'pendiente' && tieneRecibidos(pedido)"
              @click="finalizarPedido(pedido)"
              class="btn btn-success btn-sm px-3"
              :disabled="finalizando === pedido.id"
            >
              <span v-if="finalizando === pedido.id" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2-all me-1"></i>
              <span class="d-none d-sm-inline">Finalizar y reponer</span>
              <span class="d-sm-none">Finalizar</span>
            </button>

            <button
              @click="toggleExpanded(pedido.id)"
              class="btn btn-sm btn-outline-secondary"
              :title="expanded.has(pedido.id) ? 'Cerrar' : 'Ver items'"
            >
              <i class="bi" :class="expanded.has(pedido.id) ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
            </button>

            <button @click="eliminarPedidoConfirm(pedido)" class="btn btn-sm btn-outline-danger">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>

        <!-- Barra de progreso (solo pendientes) -->
        <div v-if="pedido.estado === 'pendiente' && pedido.items.length > 0" class="px-4 pt-2 pb-0">
          <div class="d-flex justify-content-between mb-1">
            <small class="text-muted">Progreso del pedido</small>
            <small class="fw-semibold text-tenant">
              {{ Math.round(contarRecibidos(pedido) / pedido.items.length * 100) }}%
            </small>
          </div>
          <div class="progress mb-3" style="height: 6px; border-radius: 3px;">
            <div
              class="progress-bar"
              role="progressbar"
              :style="{ width: (contarRecibidos(pedido) / pedido.items.length * 100) + '%', background: 'var(--primary-color)' }"
            ></div>
          </div>
        </div>

        <!-- Items del pedido (colapsable) -->
        <div v-if="expanded.has(pedido.id)" class="card-body p-0">
          <!-- Desktop: tabla -->
          <div class="d-none d-md-block">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 48px;" class="ps-4">Rec.</th>
                  <th>Producto</th>
                  <th class="text-center" style="width: 90px;">Pedido</th>
                  <th class="text-center" style="width: 120px;">Recibido</th>
                  <th class="text-end pe-4" style="width: 150px;">Precio compra</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="item in pedido.items"
                  :key="item.id"
                  :class="item.recibido ? 'item-recibido' : ''"
                >
                  <td class="ps-4">
                    <div class="form-check">
                      <input
                        type="checkbox"
                        class="form-check-input check-naranja"
                        :id="`item-${item.id}`"
                        :checked="item.recibido"
                        @change="toggleRecibido(pedido, item)"
                        :disabled="pedido.estado === 'finalizado'"
                        style="width: 1.2em; height: 1.2em; cursor: pointer;"
                      />
                    </div>
                  </td>
                  <td>
                    <div class="fw-semibold">{{ item.producto?.nombre || 'Producto' }}</div>
                    <small class="text-muted">Stock actual: {{ item.producto?.stock ?? '?' }}</small>
                  </td>
                  <td class="text-center">
                    <span class="badge bg-secondary rounded-pill">{{ item.cantidad }}</span>
                  </td>
                  <td class="text-center">
                    <template v-if="itemData[item.id] && item.recibido && pedido.estado === 'pendiente'">
                      <input
                        v-model.number="itemData[item.id].cantidadRecibida"
                        type="number"
                        class="form-control form-control-sm text-center"
                        min="0"
                        style="width: 80px; margin: auto;"
                        @change="guardarItemLocal(pedido, item)"
                      />
                    </template>
                    <span v-else-if="item.recibido" class="text-success fw-semibold">
                      {{ itemData[item.id]?.cantidadRecibida || item.cantidadRecibida || item.cantidad }}
                    </span>
                    <span v-else class="text-muted">—</span>
                  </td>
                  <td class="text-end pe-4">
                    <template v-if="itemData[item.id] && item.recibido && pedido.estado === 'pendiente'">
                      <div class="input-group input-group-sm" style="width: 120px; margin-left: auto;">
                        <span class="input-group-text">$</span>
                        <input
                          v-model.number="itemData[item.id].precioCompra"
                          type="number"
                          class="form-control text-end"
                          min="0"
                          step="0.01"
                          @change="guardarItemLocal(pedido, item)"
                        />
                      </div>
                    </template>
                    <span v-else-if="item.recibido" class="text-muted">
                      ${{ itemData[item.id]?.precioCompra || item.precioCompra || 0 }}
                    </span>
                    <span v-else class="text-muted">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile: cards por item -->
          <div class="d-md-none p-3 d-flex flex-column gap-2">
            <div
              v-for="item in pedido.items"
              :key="item.id"
              class="rounded-2 border p-3"
              :class="item.recibido ? 'border-success bg-success bg-opacity-10' : 'border-light bg-light'"
            >
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <div class="fw-semibold">{{ item.producto?.nombre || 'Producto' }}</div>
                  <small class="text-muted" :class="{'text-danger fw-bold': (item.producto?.stock ?? 0) <= umbralStock}">
                    Stock actual: {{ item.producto?.stock ?? '?' }}
                  </small>
                  <div class="small">Pedido: {{ item.cantidad }} unidades</div>
                </div>
                <div class="form-check form-switch ps-0">
                  <input
                    type="checkbox"
                    class="form-check-input"
                    role="switch"
                    :id="`mob-item-${item.id}`"
                    :checked="item.recibido"
                    @change="toggleRecibido(pedido, item)"
                    :disabled="pedido.estado === 'finalizado'"
                    style="width: 2em; height: 1.2em; cursor: pointer;"
                  />
                </div>
              </div>
              <template v-if="itemData[item.id] && item.recibido && pedido.estado === 'pendiente'">
                <div class="row g-2 mt-1">
                  <div class="col-6">
                    <label class="form-label small mb-1 text-muted">Cant. recibida</label>
                    <input
                      v-model.number="itemData[item.id].cantidadRecibida"
                      type="number"
                      class="form-control form-control-sm text-center"
                      min="0"
                      @change="guardarItemLocal(pedido, item)"
                    />
                  </div>
                  <div class="col-6">
                    <label class="form-label small mb-1 text-muted">Precio compra</label>
                    <div class="input-group input-group-sm">
                      <span class="input-group-text">$</span>
                      <input
                        v-model.number="itemData[item.id].precioCompra"
                        type="number"
                        class="form-control"
                        min="0"
                        step="0.01"
                        @change="guardarItemLocal(pedido, item)"
                      />
                    </div>
                  </div>
                </div>
              </template>
              <div v-else-if="item.recibido" class="text-success small mt-1 fw-semibold">
                <i class="bi bi-check-circle me-1"></i>Recibido
              </div>
            </div>
          </div>
        </div>

        <!-- Footer collapsed: resumen rápido -->
        <div v-if="!expanded.has(pedido.id)" class="card-footer bg-transparent border-0 pb-3 px-4">
          <div class="d-flex gap-2 flex-wrap">
            <span
              v-for="item in pedido.items"
              :key="item.id"
              class="badge rounded-pill"
              :class="item.recibido ? 'bg-success' : 'bg-light text-dark border'"
              style="font-size: 0.75rem;"
            >
              <i class="bi me-1" :class="item.recibido ? 'bi-check' : 'bi-hourglass'"></i>
              {{ item.producto?.nombre || '?' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  obtenerPedidos,
  crearPedido,
  actualizarItemPedido,
  finalizarPedido as finalizarPedidoApi,
  eliminarPedido,
} from '@/services/pedidoService';
import api from '@/services/api';

export default {
  name: 'PedidosPendientesView',

  setup() {
    const router = useRouter();
    const pedidos = ref([]);
    const cargando = ref(false);
    const finalizando = ref(null);
    const itemData = reactive({});
    const expanded = reactive(new Set());

    const cargarLocalStorage = () => {
      try {
        const data = localStorage.getItem('pedidos_items_data');
        return data ? JSON.parse(data) : {};
      } catch { return {}; }
    };

    const guardarLocalStorage = () => {
      localStorage.setItem('pedidos_items_data', JSON.stringify(itemData));
    };

    const cargarPedidos = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerPedidos();
        const stored = cargarLocalStorage();

        // ✅ Inicializar itemData ANTES de asignar a pedidos.value
        //    para evitar que el template acceda a itemData[id] undefined
        data.forEach(p => {
          p.items.forEach(item => {
            if (stored[item.id]) {
              itemData[item.id] = {
                cantidadRecibida: stored[item.id].cantidadRecibida ?? item.cantidadRecibida ?? item.cantidad,
                precioCompra:     stored[item.id].precioCompra     ?? item.precioCompra     ?? 0,
                recibido:         stored[item.id].recibido         ?? item.recibido         ?? false,
              };
              if (stored[item.id].recibido) item.recibido = true;
            } else {
              itemData[item.id] = {
                cantidadRecibida: item.cantidadRecibida ?? item.cantidad,
                precioCompra:     item.precioCompra     ?? 0,
                recibido:         item.recibido         ?? false,
              };
            }
          });
          // Expandir pendientes por defecto
          if (p.estado === 'pendiente') expanded.add(p.id);
        });

        // Asignar a pedidos DESPUÉS de que itemData ya esté listo
        pedidos.value = data;
      } catch (e) {
        console.error('Error al cargar pedidos:', e);
      } finally {
        cargando.value = false;
      }
    };

    const toggleExpanded = (id) => {
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
    };

    const toggleRecibido = async (pedido, item) => {
      item.recibido = !item.recibido;

      // Garantizar que itemData[item.id] exista SIEMPRE antes de marcar
      if (!itemData[item.id]) {
        itemData[item.id] = {
          cantidadRecibida: item.cantidadRecibida ?? item.cantidad,
          precioCompra:     item.precioCompra     ?? 0,
          recibido:         item.recibido,
        };
      } else {
        itemData[item.id].recibido = item.recibido;
      }

      guardarLocalStorage();

      try {
        await actualizarItemPedido(pedido.id, item.id, {
          recibido:         item.recibido,
          cantidadRecibida: itemData[item.id].cantidadRecibida,
          precioCompra:     itemData[item.id].precioCompra,
        });
      } catch (e) {
        console.error('Error al actualizar item:', e);
      }
    };

    const guardarItemLocal = async (pedido, item) => {
      guardarLocalStorage();
      try {
        await actualizarItemPedido(pedido.id, item.id, {
          recibido:         item.recibido,
          cantidadRecibida: itemData[item.id]?.cantidadRecibida,
          precioCompra:     itemData[item.id]?.precioCompra,
        });
      } catch (e) {
        console.error('Error al guardar item:', e);
      }
    };

    const contarRecibidos = (pedido) => pedido.items.filter(i => i.recibido).length;
    const tieneRecibidos  = (pedido) => pedido.items.some(i => i.recibido);

    const finalizarPedido = async (pedido) => {
      finalizando.value = pedido.id;
      try {
        await finalizarPedidoApi(pedido.id);

        const itemsRecibidos = pedido.items
          .filter(i => i.recibido)
          .map(i => ({
            productoId:   i.productoId || i.producto?.id,
            nombre:       i.producto?.nombre || 'Producto',
            stockActual:  i.producto?.stock  || 0,
            precioActual: i.producto?.precio || 0,
            cantidad:     itemData[i.id]?.cantidadRecibida ?? i.cantidad,
            precioCompra: itemData[i.id]?.precioCompra     ?? 0,
          }));

        localStorage.setItem('reposicion_items', JSON.stringify(itemsRecibidos));

        pedido.items.forEach(i => delete itemData[i.id]);
        guardarLocalStorage();

        router.push({ name: 'reposicion' });
      } catch (error) {
        console.error('Error al finalizar pedido:', error);
        alert('Error al finalizar el pedido.');
      } finally {
        finalizando.value = null;
      }
    };

    // ─── Nuevo Pedido (desde cualquier producto) ───────────────
    const modalNuevoPedido       = ref(false);
    const busquedaNuevoPedido    = ref('');
    const resultadosNuevoPedido  = ref([]);
    const itemsNuevoPedido       = ref([]);
    const guardandoNuevoPedido   = ref(false);
    let debounceNuevoPedido      = null;

    const abrirModalNuevoPedido = () => {
      modalNuevoPedido.value      = true;
      busquedaNuevoPedido.value   = '';
      resultadosNuevoPedido.value = [];
      itemsNuevoPedido.value      = [];
    };

    const cerrarModalNuevoPedido = () => {
      modalNuevoPedido.value = false;
    };

    const buscarParaPedido = () => {
      clearTimeout(debounceNuevoPedido);
      if (busquedaNuevoPedido.value.length < 2) { resultadosNuevoPedido.value = []; return; }
      debounceNuevoPedido = setTimeout(async () => {
        try {
          const { data } = await api.get('/Productos', { params: { q: busquedaNuevoPedido.value, limit: 10 } });
          const idsEnLista = new Set(itemsNuevoPedido.value.map(i => i.productoId));
          resultadosNuevoPedido.value = (data.productos || []).filter(p => !idsEnLista.has(p._id));
        } catch { resultadosNuevoPedido.value = []; }
      }, 300);
    };

    const agregarProductoNuevoPedido = (producto) => {
      itemsNuevoPedido.value.push({
        productoId: producto._id,
        nombre:     producto.nombre,
        stock:      producto.stock || 0,
        cantidad:   Math.max(1, 5 - (producto.stock || 0)),
      });
      busquedaNuevoPedido.value   = '';
      resultadosNuevoPedido.value = [];
    };

    const quitarProductoNuevoPedido = (idx) => {
      itemsNuevoPedido.value.splice(idx, 1);
    };

    const guardarNuevoPedido = async () => {
      if (!itemsNuevoPedido.value.length) return;
      guardandoNuevoPedido.value = true;
      try {
        const items = itemsNuevoPedido.value.map(i => ({
          productoId: i.productoId,
          cantidad:   i.cantidad || 1,
        }));
        await crearPedido(items);
        cerrarModalNuevoPedido();
        await cargarPedidos();
      } catch (error) {
        console.error('Error al guardar pedido:', error);
        alert('No se pudo guardar el pedido.');
      } finally {
        guardandoNuevoPedido.value = false;
      }
    };

    const eliminarPedidoConfirm = async (pedido) => {
      if (!window.confirm(`¿Seguro que querés eliminar el pedido #${pedido.id}?`)) return;
      try {
        await eliminarPedido(pedido.id);
        pedido.items.forEach(i => delete itemData[i.id]);
        guardarLocalStorage();
        expanded.delete(pedido.id);
        pedidos.value = pedidos.value.filter(p => p.id !== pedido.id);
      } catch (error) {
        console.error('Error al eliminar pedido:', error);
        alert('No se pudo eliminar el pedido.');
      }
    };

    const formatFecha = (fecha) =>
      new Date(fecha).toLocaleDateString('es-AR', {
        day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });

    onMounted(cargarPedidos);

    return {
      pedidos, cargando, finalizando, itemData, expanded,
      cargarPedidos, toggleExpanded,
      toggleRecibido, guardarItemLocal,
      contarRecibidos, tieneRecibidos,
      finalizarPedido, eliminarPedidoConfirm,
      formatFecha,
      // nuevo pedido
      modalNuevoPedido, busquedaNuevoPedido, resultadosNuevoPedido,
      itemsNuevoPedido, guardandoNuevoPedido,
      abrirModalNuevoPedido, cerrarModalNuevoPedido,
      buscarParaPedido, agregarProductoNuevoPedido, quitarProductoNuevoPedido, guardarNuevoPedido,
    };
  },
};
</script>

<style scoped>
.item-recibido {
  background-color: rgba(76, 175, 80, 0.06) !important;
}

.check-naranja:checked {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

.card {
  transition: box-shadow 0.2s;
}
</style>
