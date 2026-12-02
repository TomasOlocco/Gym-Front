<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Reportes</h1>
        <p>{{ r ? `${fecha(r.desde)} al ${fecha(r.hasta)}` : '' }}</p>
      </div>
    </div>

    <div class="card card-body mb-3 d-flex flex-row flex-wrap gap-2 align-items-end">
      <div class="chip-filtros me-2">
        <button v-for="p in PRESETS" :key="p.id" class="btn" :class="preset === p.id ? 'btn-dark' : 'btn-light'" @click="aplicar(p.id)">{{ p.label }}</button>
      </div>
      <div><label class="form-label small mb-1">Desde</label><input v-model="desde" type="date" class="form-control form-control-sm" @change="preset = null; cargar()" /></div>
      <div><label class="form-label small mb-1">Hasta</label><input v-model="hasta" type="date" class="form-control form-control-sm" @change="preset = null; cargar()" /></div>
    </div>

    <div v-if="!r" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    <template v-else>
      <div class="row g-3 mb-3">
        <div v-for="k in kpis" :key="k.label" class="col-6 col-xl-3">
          <div class="card kpi">
            <span class="kpi-icon" :class="`bg-soft-${k.color}`"><i class="bi" :class="k.icono"></i></span>
            <div><div class="kpi-value" :class="k.clase">{{ k.valor }}</div><div class="kpi-label">{{ k.label }}</div></div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12">
          <div class="card">
            <div class="card-header">Cobrado por día</div>
            <div class="card-body">
              <div v-if="!ingresosDiarios.some((d) => d.valor)" class="text-secondary small">Sin cobros en el período.</div>
              <BarChart v-else :datos="ingresosDiarios" :formato="money" aria-label="Cobros por día" />
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card h-100">
            <div class="card-header">Ingresos por medio de pago</div>
            <div class="card-body"><BarrasH :items="porMetodo" :formato="money" /></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="card h-100">
            <div class="card-header">Ingresos por plan</div>
            <div class="card-body"><BarrasH :items="porPlan" :formato="money" /></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="card h-100">
            <div class="card-header">Gastos por categoría</div>
            <div class="card-body"><BarrasH :items="gastos" :formato="money" /></div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="card h-100">
            <div class="card-header">Asistencias por día de la semana</div>
            <div class="card-body">
              <BarChart :datos="r.asistencias.porDiaSemana.map((v, i) => ({ etiqueta: DIAS_CORTOS[i], etiquetaLarga: DIAS[i], valor: v }))" :formato="(v) => `${v} ingresos`" aria-label="Asistencias por día de la semana" />
            </div>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="card h-100">
            <div class="card-header">Asistencias por horario <small class="text-secondary fw-normal">horas pico</small></div>
            <div class="card-body">
              <BarChart :datos="porHora" :formato="(v) => `${v} ingresos`" aria-label="Asistencias por hora del día" />
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header">Membresías vendidas</div>
            <div class="card-body"><BarrasH :items="vendidas" :formato="(v) => `${v}`" /></div>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header">Retención</div>
            <div class="card-body">
              <div class="d-flex gap-4 flex-wrap">
                <div><div class="kpi-value">{{ r.socios.tasaRenovacion === null ? '—' : `${r.socios.tasaRenovacion}%` }}</div><div class="kpi-label">Tasa de renovación</div></div>
                <div><div class="kpi-value">{{ r.socios.renovaron }} / {{ r.socios.vencieron }}</div><div class="kpi-label">Renovaron / vencieron</div></div>
                <div><div class="kpi-value">{{ r.socios.altas }}</div><div class="kpi-label">Socios nuevos</div></div>
              </div>
              <p class="small text-secondary mt-3 mb-0">Se consideran las membresías que vencieron en el período y si el socio ya tiene una posterior.</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, h } from 'vue';
import api, { errorMsg } from '@/api';
import { toastError } from '@/composables/useUi';
import { money, num, fecha, hoyISO, sumarDiasISO, DIAS, DIAS_CORTOS, METODOS, CATEGORIAS_GASTO } from '@/utils/format';
import BarChart from '@/components/BarChart.vue';

/** Barras horizontales con etiqueta y valor en texto (una sola serie). */
const BarrasH = (props) => {
  const max = Math.max(0, ...props.items.map((i) => i.valor));
  if (!props.items.length) return h('div', { class: 'text-secondary small' }, 'Sin datos en el período.');
  return h('div', props.items.map((i) => h('div', { class: 'mb-2' }, [
    h('div', { class: 'd-flex justify-content-between small mb-1' }, [h('span', i.label), h('span', { class: 'fw-semibold' }, props.formato(i.valor))]),
    h('div', { class: 'hbar-track' }, [h('div', { class: 'hbar', style: { width: `${max ? (i.valor / max) * 100 : 0}%` } })]),
  ])));
};
BarrasH.props = ['items', 'formato'];

const PRESETS = [
  { id: 'mes', label: 'Este mes' },
  { id: 'anterior', label: 'Mes anterior' },
  { id: '90', label: 'Últimos 90 días' },
  { id: 'anio', label: 'Este año' },
];

const hoy = hoyISO();
const desde = ref('');
const hasta = ref('');
const preset = ref('mes');
const r = ref(null);

function aplicar(id) {
  preset.value = id;
  const [y, m] = hoy.split('-').map(Number);
  if (id === 'mes') [desde.value, hasta.value] = [`${hoy.slice(0, 8)}01`, hoy];
  if (id === 'anterior') {
    const ini = new Date(y, m - 2, 1);
    const fin = new Date(y, m - 1, 0);
    [desde.value, hasta.value] = [hoyISO(ini), hoyISO(fin)];
  }
  if (id === '90') [desde.value, hasta.value] = [sumarDiasISO(hoy, -89), hoy];
  if (id === 'anio') [desde.value, hasta.value] = [`${y}-01-01`, hoy];
  cargar();
}

async function cargar() {
  try {
    r.value = (await api.get('/reportes', { params: { desde: desde.value, hasta: hasta.value } })).data;
  } catch (e) {
    toastError(errorMsg(e));
  }
}

const ordenar = (obj, etiquetas = {}) => Object.entries(obj)
  .map(([k, v]) => ({ label: etiquetas[k] || k, valor: v }))
  .sort((a, b) => b.valor - a.valor);

const porMetodo = computed(() => ordenar(r.value.finanzas.porMetodo, METODOS));
const porPlan = computed(() => ordenar(r.value.finanzas.porPlan));
const gastos = computed(() => ordenar(r.value.finanzas.gastosPorCategoria, CATEGORIAS_GASTO));
const vendidas = computed(() => r.value.socios.membresiasVendidas.map((m) => ({ label: m.plan, valor: m.cantidad })).sort((a, b) => b.valor - a.valor));

const ingresosDiarios = computed(() => {
  const mapa = Object.fromEntries(r.value.finanzas.ingresosPorDia.map((d) => [d.fecha, d.monto]));
  const fin = r.value.hasta < hoy ? r.value.hasta : hoy;
  const dias = [];
  for (let f = r.value.desde; f <= fin; f = sumarDiasISO(f, 1)) {
    dias.push({ etiqueta: f.slice(8), etiquetaLarga: fecha(f), valor: mapa[f] || 0 });
  }
  return dias;
});

const porHora = computed(() => {
  const horas = r.value.asistencias.porHora;
  const conDatos = horas.map((v, i) => (v ? i : null)).filter((i) => i !== null);
  const ini = Math.min(6, ...conDatos);
  const fin = Math.max(22, ...conDatos);
  return horas.slice(ini, fin + 1).map((v, i) => ({ etiqueta: `${ini + i}h`, etiquetaLarga: `${ini + i}:00 a ${ini + i + 1}:00`, valor: v }));
});

const kpis = computed(() => {
  const f = r.value.finanzas;
  return [
    { label: 'Cobrado', valor: money(f.ingresos), icono: 'bi-cash-stack', color: 'success' },
    { label: 'Gastos', valor: money(f.gastos), icono: 'bi-wallet2', color: 'danger' },
    { label: 'Resultado', valor: money(f.resultado), icono: 'bi-graph-up-arrow', color: f.resultado >= 0 ? 'success' : 'danger', clase: f.resultado >= 0 ? 'text-success' : 'text-danger' },
    { label: `Asistencias · ${num(r.value.asistencias.sociosUnicos)} socios distintos`, valor: num(r.value.asistencias.total), icono: 'bi-door-open', color: 'info' },
  ];
});

onMounted(() => aplicar('mes'));
</script>
