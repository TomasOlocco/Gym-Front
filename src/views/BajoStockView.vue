<template>
  <div class="container mt-4 pb-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-exclamation-triangle me-2"></i>
          Productos con Bajo Stock
        </h1>
        <p class="text-muted mb-0">Productos con stock bajo. Seleccioná para armar un pedido o reponer directamente.</p>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <button
          v-if="seleccionados.length > 0"
          @click="reponerSeleccionados"
          class="btn shadow-sm btn-tenant"
        >
          <i class="bi bi-box-seam me-2"></i>
          Reponer ahora ({{ seleccionados.length }})
        </button>
        <button
          v-if="seleccionados.length > 0"
          @click="copiarListaPedido"
          class="btn btn-success shadow-sm"
        >
          <i class="bi bi-clipboard-check me-2"></i>
          Copiar lista ({{ seleccionados.length }})
        </button>
        <button
          v-if="seleccionados.length > 0"
          @click="guardarPedido"
          class="btn btn-primary shadow-sm"
          :disabled="guardandoPedido"
        >
          <span v-if="guardandoPedido" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-save me-2"></i>
          Guardar pedido
        </button>
      </div>
    </div>

    <!-- Flujo visual -->
    <div class="row g-3 mb-4">
      <div class="col-4">
        <div class="card border-0 shadow-sm text-center h-100" style="border-left: 4px solid #ffc107 !important;">
          <div class="card-body py-3">
            <i class="bi bi-exclamation-triangle display-6 text-warning"></i>
            <h5 class="fw-bold mt-2 mb-0">1. Revisar</h5>
            <small class="text-muted">Seleccioná los productos que necesitás</small>
          </div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm text-center h-100" style="border-left: 4px solid #0d6efd !important;">
          <div class="card-body py-3">
            <i class="bi bi-clipboard-check display-6 text-primary"></i>
            <h5 class="fw-bold mt-2 mb-0">2. Pedir</h5>
            <small class="text-muted">Guardá un pedido o copiá la lista</small>
          </div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm text-center h-100" style="border-left: 4px solid var(--primary-color) !important;">
          <div class="card-body py-3">
            <i class="bi bi-box-seam display-6 text-tenant"></i>
            <h5 class="fw-bold mt-2 mb-0">3. Reponer</h5>
            <small class="text-muted">Cargá stock cuando llegue la mercadería</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Mensaje copiado -->
    <div v-if="copiado" class="alert alert-success alert-dismissible fade show py-2">
      <i class="bi bi-check-circle me-2"></i>Lista copiada al portapapeles!
      <button type="button" class="btn-close" @click="copiado = false"></button>
    </div>

    <!-- Spinner mientras carga -->
    <div v-if="cargando" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
    </div>

    <!-- Mensaje si no hay productos -->
    <div v-else-if="productos.length === 0" class="text-center py-5">
      <i class="bi bi-check-circle display-1 text-success"></i>
      <h4 class="fw-bold mt-3">Todo en orden!</h4>
      <p class="text-muted">No hay productos con stock bajo en este momento.</p>
    </div>

    <!-- Tabla de productos con seleccion -->
    <div v-else>
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <span class="fw-bold">
            <i class="bi bi-list-check me-2"></i>{{ total }} producto(s) con stock bajo
          </span>
          <span v-if="seleccionados.length > 0" class="badge rounded-pill badge-tenant">
            {{ seleccionados.length }} seleccionado(s)
          </span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 40px;">
                    <input type="checkbox" class="form-check-input" v-model="todoSeleccionado" @change="toggleTodos" />
                  </th>
                  <th>Producto</th>
                  <th class="text-center">Stock actual</th>
                  <th class="text-center" style="width: 130px;">Cantidad a pedir</th>
                  <th class="text-center" style="width: 100px;">Acción</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in productos" :key="p._id" :class="{ 'table-warning': estaSeleccionado(p._id) }">
                  <td>
                    <input type="checkbox" class="form-check-input" :checked="estaSeleccionado(p._id)" @change="toggleSeleccion(p)" />
                  </td>
                  <td>
                    <strong>{{ p.nombre }}</strong>
                    <small class="text-muted d-block">{{ p.descripcion || '' }}</small>
                    <!-- Variantes con bajo stock (ropa) -->
                    <div v-if="p.variantesBajas && p.variantesBajas.length" class="d-flex flex-wrap gap-1 mt-1">
                      <span
                        v-for="v in p.variantesBajas"
                        :key="v.id"
                        class="badge"
                        :class="v.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'"
                        style="font-size:0.7rem"
                      >
                        {{ v.talle }}/{{ v.color }}: {{ v.stock }}
                      </span>
                    </div>
                  </td>
                  <td class="text-center">
                    <span class="badge rounded-pill fs-6" :class="p.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'">
                      {{ p.stock }}
                    </span>
                  </td>
                  <td>
                    <input
                      v-if="estaSeleccionado(p._id)"
                      v-model.number="cantidades[p._id]"
                      type="number"
                      class="form-control text-center"
                      min="1"
                      placeholder="Cant."
                    />
                    <span v-else class="text-muted">—</span>
                  </td>
                  <td class="text-center">
                    <button
                      @click="reponerUno(p)"
                      class="btn btn-sm btn-outline-warning"
                      title="Ir a reponer este producto"
                    >
                      <i class="bi bi-box-seam"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Paginacion -->
      <nav class="d-flex justify-content-center my-4">
        <b-pagination
          v-model="page"
          :total-rows="total"
          :per-page="limit"
          @update:model-value="cargar"
        />
      </nav>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerProductosBajoStock } from '@/services/productoService';
import { crearPedido } from '@/services/pedidoService';
import { useTenant } from '@/composables/useTenant';

export default {
  name: 'ProductosBajoStockView',

  setup() {
    const router = useRouter();
    const tenant = useTenant();
    const esRopa = tenant.rubro?.value === 'ropa' || tenant.rubro === 'ropa';
    const bajoStockParams = esRopa ? { threshold: 1, checkVariantes: 'true' } : { threshold: 2 };
    const productos = ref([]);
    const cargando = ref(false);
    const page = ref(1);
    const limit = ref(20);
    const total = ref(0);
    const copiado = ref(false);
    const guardandoPedido = ref(false);

    const seleccionados = ref([]);
    const cantidades = reactive({});
    const todoSeleccionado = ref(false);

    const cargar = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerProductosBajoStock(page.value, limit.value, bajoStockParams);
        productos.value = data.productos;
        total.value = data.total;
      } catch (e) {
        console.error('Error al cargar productos con bajo stock:', e);
      } finally {
        cargando.value = false;
      }
    };

    const estaSeleccionado = (id) => seleccionados.value.includes(id);

    const toggleSeleccion = (producto) => {
      const idx = seleccionados.value.indexOf(producto._id);
      if (idx >= 0) {
        seleccionados.value.splice(idx, 1);
        delete cantidades[producto._id];
      } else {
        seleccionados.value.push(producto._id);
        cantidades[producto._id] = Math.max(1, 5 - producto.stock);
      }
    };

    const toggleTodos = () => {
      if (todoSeleccionado.value) {
        productos.value.forEach(p => {
          if (!seleccionados.value.includes(p._id)) {
            seleccionados.value.push(p._id);
            cantidades[p._id] = Math.max(1, 5 - p.stock);
          }
        });
      } else {
        seleccionados.value = [];
        Object.keys(cantidades).forEach(k => delete cantidades[k]);
      }
    };

    const generarTextoLista = () => {
      const items = seleccionados.value
        .map(id => {
          const p = productos.value.find(pr => pr._id === id);
          if (!p) return null;
          const cant = cantidades[id] || 1;
          return `• ${p.nombre}${p.descripcion ? ' (' + p.descripcion + ')' : ''} — Cantidad: ${cant}`;
        })
        .filter(Boolean);

      const fecha = new Date().toLocaleDateString('es-AR');
      return `📋 Lista de pedido - ${fecha}\n\n${items.join('\n')}\n\nTotal: ${items.length} producto(s)`;
    };

    const copiarListaPedido = async () => {
      const texto = generarTextoLista();
      try {
        await navigator.clipboard.writeText(texto);
        copiado.value = true;
        setTimeout(() => { copiado.value = false; }, 3000);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = texto;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copiado.value = true;
        setTimeout(() => { copiado.value = false; }, 3000);
      }
    };

    const guardarPedido = async () => {
      if (seleccionados.value.length === 0) return;
      guardandoPedido.value = true;
      try {
        const items = seleccionados.value.map(id => ({
          productoId: id,
          cantidad: cantidades[id] || 1,
        }));
        await crearPedido(items);
        alert('Pedido guardado exitosamente. Podés verlo en Pedidos Pendientes.');
        seleccionados.value = [];
        Object.keys(cantidades).forEach(k => delete cantidades[k]);
        todoSeleccionado.value = false;
      } catch (error) {
        console.error('Error al guardar pedido:', error);
        alert('No se pudo guardar el pedido.');
      } finally {
        guardandoPedido.value = false;
      }
    };

    // Ir a reponer stock con los seleccionados pre-cargados
    const reponerSeleccionados = () => {
      const itemsParaReponer = seleccionados.value.map(id => {
        const p = productos.value.find(pr => pr._id === id);
        return {
          productoId: id,
          nombre: p?.nombre || 'Producto',
          stockActual: p?.stock || 0,
          precioActual: p?.precio || 0,
          cantidad: cantidades[id] || 1,
          precioCompra: p?.precioCompra || 0,
        };
      });
      localStorage.setItem('reposicion_items', JSON.stringify(itemsParaReponer));
      router.push({ name: 'reposicion' });
    };

    // Ir a reponer un solo producto
    const reponerUno = (producto) => {
      const items = [{
        productoId: producto._id,
        nombre: producto.nombre,
        stockActual: producto.stock,
        precioActual: producto.precio,
        cantidad: Math.max(1, 5 - producto.stock),
        precioCompra: producto.precioCompra || 0,
      }];
      localStorage.setItem('reposicion_items', JSON.stringify(items));
      router.push({ name: 'reposicion' });
    };

    onMounted(cargar);
    watch(page, cargar);

    return {
      productos, total, page, limit, cargando, cargar,
      seleccionados, cantidades, todoSeleccionado, copiado, guardandoPedido,
      estaSeleccionado, toggleSeleccion, toggleTodos,
      copiarListaPedido, guardarPedido,
      reponerSeleccionados, reponerUno,
    };
  },
};
</script>

<style scoped>
.table-warning {
  background-color: rgba(255, 193, 7, 0.1) !important;
}
</style>
