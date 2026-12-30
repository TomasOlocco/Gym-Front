<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Cobros</h1>
        <p>Caja por período y medio de pago.</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" @click="modalSuelto = true"><i class="bi bi-plus-lg me-1"></i>Cobro suelto</button>
        <button class="btn btn-primary" @click="modalMembresia = true"><i class="bi bi-cash-coin me-1"></i>Cobrar membresía</button>
      </div>
    </div>

    <div class="card filtros-bar align-items-end mb-3">
      <div class="chip-filtros me-2">
        <button v-for="p in PRESETS" :key="p.id" class="btn" :class="preset === p.id ? 'btn-dark' : 'btn-light'" @click="aplicarPreset(p.id)">{{ p.label }}</button>
      </div>
      <div>
        <label class="form-label small mb-1">Desde</label>
        <input v-model="desde" type="date" class="form-control form-control-sm" @change="preset = null; cargar()" />
      </div>
      <div>
        <label class="form-label small mb-1">Hasta</label>
        <input v-model="hasta" type="date" class="form-control form-control-sm" @change="preset = null; cargar()" />
      </div>
      <div>
        <label class="form-label small mb-1">Medio</label>
        <select v-model="metodo" class="form-select form-select-sm" @change="cargar">
          <option value="">Todos</option>
          <option v-for="(l, k) in METODOS" :key="k" :value="k">{{ l }}</option>
        </select>
      </div>
    </div>

    <div v-if="r" class="row g-3 mb-3">
      <div class="col-md-4 col-xl-3">
        <div class="card kpi">
          <span class="kpi-icon bg-soft-success"><i class="bi bi-cash-stack"></i></span>
          <div><div class="kpi-value">{{ money(r.total) }}</div><div class="kpi-label">Total cobrado · {{ r.pagos.length }} cobros</div></div>
        </div>
      </div>
      <div class="col-md-8 col-xl-9">
        <div class="card card-body h-100 d-flex flex-row flex-wrap gap-4 align-items-center">
          <div v-for="(label, k) in METODOS" :key="k" class="lh-sm">
            <div class="small text-secondary">{{ label }}</div>
            <div class="fw-bold">{{ money(r.porMetodo[k] || 0) }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div v-if="!r" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      <div v-else-if="!r.pagos.length" class="empty-state"><i class="bi bi-receipt"></i>No hay cobros en el período.</div>
      <div v-else class="table-responsive">
        <table class="table table-hover">
          <thead><tr><th>Fecha</th><th>Socio</th><th class="col-oculta-sm">Concepto</th><th class="col-oculta-sm">Medio</th><th class="col-oculta-md">Cobró</th><th class="num">Monto</th><th v-if="puede()"></th></tr></thead>
          <tbody>
            <tr v-for="p in r.pagos" :key="p.id">
              <td class="small text-nowrap">{{ fechaHora(p.fecha) }}</td>
              <td>
                <RouterLink v-if="p.socio" :to="`/socios/${p.socio.id}`" class="fw-semibold">{{ p.socio.apellido }}, {{ p.socio.nombre }}</RouterLink>
                <span v-else class="text-secondary">—</span>
              </td>
              <td class="col-oculta-sm">{{ p.concepto }}</td>
              <td class="small col-oculta-sm">{{ METODOS[p.metodo] }}</td>
              <td class="small text-secondary col-oculta-md">{{ p.usuario?.nombre || '—' }}</td>
              <td class="num fw-semibold">{{ money(p.monto) }}</td>
              <td v-if="puede()" class="text-end">
                <button class="btn btn-sm btn-link text-secondary" title="Anular cobro" @click="anular(p)"><i class="bi bi-trash"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <MembresiaModal v-if="modalMembresia" @cerrar="modalMembresia = false" @guardado="modalMembresia = false; cargar()" />
    <PagoModal v-if="modalSuelto" @cerrar="modalSuelto = false" @guardado="modalSuelto = false; cargar()" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { money, fechaHora, hoyISO, sumarDiasISO, METODOS } from '@/utils/format';
import MembresiaModal from '@/components/MembresiaModal.vue';
import PagoModal from '@/components/PagoModal.vue';

const PRESETS = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'ayer', label: 'Ayer' },
  { id: '7d', label: 'Últimos 7 días' },
  { id: 'mes', label: 'Este mes' },
];

const hoy = hoyISO();
const desde = ref(hoy);
const hasta = ref(hoy);
const metodo = ref('');
const preset = ref('hoy');
const r = ref(null);
const modalMembresia = ref(false);
const modalSuelto = ref(false);

function aplicarPreset(id) {
  preset.value = id;
  const rangos = {
    hoy: [hoy, hoy],
    ayer: [sumarDiasISO(hoy, -1), sumarDiasISO(hoy, -1)],
    '7d': [sumarDiasISO(hoy, -6), hoy],
    mes: [`${hoy.slice(0, 8)}01`, hoy],
  };
  [desde.value, hasta.value] = rangos[id];
  cargar();
}

async function cargar() {
  try {
    const { data } = await api.get('/pagos', { params: { desde: desde.value, hasta: hasta.value, metodo: metodo.value || undefined } });
    r.value = data;
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function anular(p) {
  if (!(await confirmar(`¿Anular el cobro de ${money(p.monto)} (${p.concepto})? Esta acción no se puede deshacer.`, { textoOk: 'Anular', peligro: true }))) return;
  try {
    await api.delete(`/pagos/${p.id}`);
    toast('Cobro anulado');
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

onMounted(cargar);
</script>
