<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Gastos</h1>
        <p>Alquiler, servicios, sueldos, mantenimiento y otros egresos.</p>
      </div>
      <button class="btn btn-primary" @click="editar()"><i class="bi bi-plus-lg me-1"></i>Nuevo gasto</button>
    </div>

    <div class="card filtros-bar align-items-end mb-3">
      <div>
        <label class="form-label small mb-1">Mes</label>
        <input v-model="mes" type="month" class="form-control form-control-sm" @change="cargar" />
      </div>
      <div>
        <label class="form-label small mb-1">Categoría</label>
        <select v-model="categoria" class="form-select form-select-sm" @change="cargar">
          <option value="">Todas</option>
          <option v-for="(l, k) in CATEGORIAS_GASTO" :key="k" :value="k">{{ l }}</option>
        </select>
      </div>
    </div>

    <div v-if="r" class="row g-3">
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">Total del período</div>
          <div class="card-body">
            <div class="fs-3 fw-bold mb-3">{{ money(r.total) }}</div>
            <div v-for="c in categorias" :key="c.key" class="mb-2">
              <div class="d-flex justify-content-between small mb-1">
                <span>{{ CATEGORIAS_GASTO[c.key] }}</span>
                <span class="fw-semibold">{{ money(c.monto) }}</span>
              </div>
              <div class="hbar-track"><div class="hbar" :style="{ width: `${(c.monto / r.total) * 100}%` }"></div></div>
            </div>
            <div v-if="!categorias.length" class="text-secondary small">Sin gastos.</div>
          </div>
        </div>
      </div>
      <div class="col-lg-8">
        <div class="card">
          <div v-if="!r.gastos.length" class="empty-state"><i class="bi bi-wallet2"></i>No hay gastos en el período.</div>
          <div v-else class="table-responsive">
            <table class="table table-hover">
              <thead><tr><th>Fecha</th><th>Concepto</th><th class="col-oculta-sm">Categoría</th><th class="col-oculta-md">Medio</th><th class="num">Monto</th><th></th></tr></thead>
              <tbody>
                <tr v-for="g in r.gastos" :key="g.id">
                  <td class="small text-nowrap">{{ fecha(g.fecha) }}</td>
                  <td>{{ g.concepto }}<div v-if="g.notas" class="small text-secondary">{{ g.notas }}</div></td>
                  <td class="col-oculta-sm"><span class="estado-badge bg-soft-secondary">{{ CATEGORIAS_GASTO[g.categoria] || g.categoria }}</span></td>
                  <td class="small col-oculta-md">{{ METODOS[g.metodo] }}</td>
                  <td class="num fw-semibold">{{ money(g.monto) }}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-link text-secondary" title="Editar" @click="editar(g)"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-link text-secondary" title="Eliminar" @click="eliminar(g)"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <AppModal v-if="form" :titulo="form.id ? 'Editar gasto' : 'Nuevo gasto'" @cerrar="form = null">
      <form id="form-gasto" class="row g-3" @submit.prevent="guardar">
        <div class="col-md-8"><label class="form-label">Concepto *</label><input v-model="form.concepto" class="form-control" required maxlength="120" /></div>
        <div class="col-md-4">
          <label class="form-label">Categoría</label>
          <select v-model="form.categoria" class="form-select"><option v-for="(l, k) in CATEGORIAS_GASTO" :key="k" :value="k">{{ l }}</option></select>
        </div>
        <div class="col-md-4">
          <label class="form-label">Monto *</label>
          <div class="input-group"><span class="input-group-text">$</span><input v-model.number="form.monto" type="number" min="0" class="form-control" required /></div>
        </div>
        <div class="col-md-4"><label class="form-label">Fecha</label><input v-model="form.fecha" type="date" class="form-control" /></div>
        <div class="col-md-4">
          <label class="form-label">Medio</label>
          <select v-model="form.metodo" class="form-select"><option v-for="(l, k) in METODOS" :key="k" :value="k">{{ l }}</option></select>
        </div>
        <div class="col-12"><label class="form-label">Notas</label><input v-model="form.notas" class="form-control" maxlength="300" /></div>
      </form>
      <template #footer>
        <button class="btn btn-light" @click="form = null">Cancelar</button>
        <button class="btn btn-primary" form="form-gasto">Guardar</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { money, fecha, hoyISO, soloFecha, CATEGORIAS_GASTO, METODOS } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';

const mes = ref(hoyISO().slice(0, 7));
const categoria = ref('');
const r = ref(null);
const form = ref(null);

const categorias = computed(() => Object.entries(r.value.porCategoria)
  .map(([key, monto]) => ({ key, monto }))
  .sort((a, b) => b.monto - a.monto));

async function cargar() {
  const [y, m] = mes.value.split('-').map(Number);
  const ultimo = new Date(y, m, 0).getDate();
  const { data } = await api.get('/gastos', {
    params: { desde: `${mes.value}-01`, hasta: `${mes.value}-${ultimo}`, categoria: categoria.value || undefined },
  });
  r.value = data;
}

function editar(g) {
  form.value = g
    ? { id: g.id, concepto: g.concepto, categoria: g.categoria, monto: g.monto, fecha: soloFecha(g.fecha), metodo: g.metodo, notas: g.notas || '' }
    : { concepto: '', categoria: 'otros', monto: null, fecha: hoyISO(), metodo: 'efectivo', notas: '' };
}

async function guardar() {
  const { id, ...datos } = form.value;
  try {
    if (id) await api.patch(`/gastos/${id}`, datos);
    else await api.post('/gastos', datos);
    toast('Gasto guardado');
    form.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function eliminar(g) {
  if (!(await confirmar(`¿Eliminar el gasto "${g.concepto}" por ${money(g.monto)}?`, { textoOk: 'Eliminar', peligro: true }))) return;
  await api.delete(`/gastos/${g.id}`);
  toast('Gasto eliminado');
  cargar();
}

onMounted(cargar);
</script>
