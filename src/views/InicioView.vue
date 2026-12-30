<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Hola, {{ auth.user.nombre }} 👋</h1>
        <p>{{ fechaLarga(hoy) }}</p>
      </div>
      <div class="d-flex gap-2">
        <button v-if="puede('recepcion')" class="btn btn-outline-secondary" @click="modalSocio = true">
          <i class="bi bi-person-plus me-1"></i>Nuevo socio
        </button>
        <button v-if="puede('recepcion')" class="btn btn-primary" @click="renovar = {}">
          <i class="bi bi-cash-coin me-1"></i>Cobrar membresía
        </button>
      </div>
    </div>

    <div v-if="!d" class="text-center py-5"><div class="spinner-border text-primary"></div></div>

    <template v-else>
      <!-- KPIs -->
      <div class="row g-3 mb-4">
        <div v-for="k in kpis" :key="k.label" class="col-6 col-xl-3">
          <component :is="k.to ? 'RouterLink' : 'div'" :to="k.to" class="card kpi text-reset">
            <span class="kpi-icon" :class="`bg-soft-${k.color}`"><i class="bi" :class="k.icono"></i></span>
            <div class="min-w-0">
              <div class="kpi-value">{{ k.valor }}</div>
              <div class="kpi-label">{{ k.label }}</div>
            </div>
          </component>
        </div>
      </div>

      <div class="row g-3">
        <!-- Columna principal -->
        <div class="col-xl-8 d-flex flex-column gap-3">
          <div class="card">
            <div class="card-header">
              <span><i class="bi bi-hourglass-split text-warning me-2"></i>Vencimientos próximos</span>
              <RouterLink to="/socios?estado=por_vencer" class="small">Ver todos</RouterLink>
            </div>
            <div v-if="!d.porVencer.length" class="empty-state py-4"><i class="bi bi-emoji-smile"></i>No hay membresías por vencer en los próximos {{ gym.diasAvisoVencimiento }} días.</div>
            <div v-for="s in d.porVencer" :key="s.id" class="list-row">
              <span class="avatar">{{ iniciales(s) }}</span>
              <RouterLink :to="`/socios/${s.id}`" class="flex-grow-1 text-reset lh-sm min-w-0">
                <div class="fw-semibold text-truncate">{{ s.apellido }}, {{ s.nombre }}</div>
                <small class="text-secondary">{{ s.plan }} · {{ s.diasRestantes === 0 ? 'vence hoy' : `vence en ${s.diasRestantes} día(s)` }}</small>
              </RouterLink>
              <a v-if="s.telefono" :href="whatsapp(s.telefono, mensajeVence(s))" target="_blank" rel="noopener" class="btn btn-sm btn-light" title="Avisar por WhatsApp">
                <i class="bi bi-whatsapp text-success"></i>
              </a>
              <button v-if="puede('recepcion')" class="btn btn-sm btn-outline-primary" @click="renovar = s">Renovar</button>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span><i class="bi bi-x-circle text-danger me-2"></i>Vencidos en los últimos 30 días</span>
              <RouterLink to="/socios?estado=vencido" class="small">Ver todos</RouterLink>
            </div>
            <div v-if="!d.vencidos.length" class="empty-state py-4"><i class="bi bi-check2-all"></i>No hay socios vencidos recientemente.</div>
            <div v-for="s in d.vencidos" :key="s.id" class="list-row">
              <span class="avatar">{{ iniciales(s) }}</span>
              <RouterLink :to="`/socios/${s.id}`" class="flex-grow-1 text-reset lh-sm min-w-0">
                <div class="fw-semibold text-truncate">{{ s.apellido }}, {{ s.nombre }}</div>
                <small class="text-secondary">{{ s.plan }} · vencido hace {{ -s.diasRestantes }} día(s)</small>
              </RouterLink>
              <a v-if="s.telefono" :href="whatsapp(s.telefono, mensajeVencido(s))" target="_blank" rel="noopener" class="btn btn-sm btn-light" title="Contactar por WhatsApp">
                <i class="bi bi-whatsapp text-success"></i>
              </a>
              <button v-if="puede('recepcion')" class="btn btn-sm btn-outline-primary" @click="renovar = s">Renovar</button>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span><i class="bi bi-bar-chart me-2 text-primary"></i>Ingresos de socios · últimos 14 días</span>
              <small class="text-secondary">Total {{ num(totalSerie) }}</small>
            </div>
            <div class="card-body">
              <BarChart :datos="serie" aria-label="Asistencias por día, últimos 14 días" :formato="(v) => `${v} ingresos`" vacio="Todavía no hay ingresos registrados en estas dos semanas." />
            </div>
          </div>
        </div>

        <!-- Columna lateral -->
        <div class="col-xl-4 d-flex flex-column gap-3">
          <div class="card">
            <div class="card-header">
              <span><i class="bi bi-calendar-event me-2 text-primary"></i>Clases de hoy</span>
              <RouterLink to="/clases" class="small">Agenda</RouterLink>
            </div>
            <div v-if="!d.clasesHoy.length" class="empty-state py-4"><i class="bi bi-calendar-x"></i>Hoy no hay clases programadas.</div>
            <RouterLink v-for="c in d.clasesHoy" :key="c.id" :to="`/clases?fecha=${hoy}&clase=${c.id}`" class="list-row clickable">
              <span class="fw-bold text-nowrap" style="width: 3rem">{{ c.horaInicio }}</span>
              <span class="color-dot" :style="{ background: c.actividad.color }"></span>
              <div class="flex-grow-1 lh-sm min-w-0">
                <div class="fw-semibold">{{ c.actividad.nombre }}</div>
                <small class="text-secondary">{{ c.instructor?.nombre || 'Sin instructor' }}{{ c.sala ? ` · ${c.sala}` : '' }}</small>
              </div>
              <span class="small fw-semibold" :class="c.reservados >= c.cupo ? 'text-danger' : 'text-secondary'">{{ c.reservados }}/{{ c.cupo }}</span>
            </RouterLink>
          </div>

          <div v-if="d.cumpleanos.length" class="card">
            <div class="card-header"><span>🎂 Cumpleaños de hoy</span></div>
            <div v-for="s in d.cumpleanos" :key="s.id" class="list-row">
              <RouterLink :to="`/socios/${s.id}`" class="flex-grow-1 text-reset fw-semibold">{{ s.nombre }} {{ s.apellido }}</RouterLink>
              <a v-if="s.telefono" :href="whatsapp(s.telefono, `¡Feliz cumpleaños ${s.nombre}! Te saluda todo el equipo de ${gym.nombre} 🎉`)" target="_blank" rel="noopener" class="btn btn-sm btn-light">
                <i class="bi bi-whatsapp text-success"></i>
              </a>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <span><i class="bi bi-tools me-2 text-warning"></i>Equipamiento a revisar</span>
              <RouterLink to="/equipamiento" class="small">Ver</RouterLink>
            </div>
            <div v-if="!d.equipos.length" class="empty-state py-4"><i class="bi bi-check-circle"></i>Todo el equipamiento está operativo.</div>
            <div v-for="e in d.equipos" :key="e.id" class="list-row">
              <div class="flex-grow-1 lh-sm min-w-0">
                <div class="fw-semibold text-truncate">{{ e.nombre }}</div>
                <small class="text-secondary">
                  {{ e.estado !== 'operativo' ? ESTADOS_EQUIPO[e.estado].label : `Service: ${fecha(e.proximoMantenimiento)}` }}
                </small>
              </div>
              <EstadoBadge :estado="e.estado" tipo="equipo" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <SocioFormModal v-if="modalSocio" @cerrar="modalSocio = false" @guardado="(s) => router.push(`/socios/${s.id}`)" />
    <MembresiaModal v-if="renovar" :socio="renovar.id ? renovar : null" :plan-nombre="renovar.plan" @cerrar="renovar = null" @guardado="renovar = null; cargar()" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/api';
import { auth, puede } from '@/stores/auth';
import { gym } from '@/stores/gym';
import { money, num, fecha, fechaLarga, hoyISO, iniciales, whatsapp, ESTADOS_EQUIPO, DIAS_CORTOS, diaSemana } from '@/utils/format';
import BarChart from '@/components/BarChart.vue';
import EstadoBadge from '@/components/EstadoBadge.vue';
import SocioFormModal from '@/components/SocioFormModal.vue';
import MembresiaModal from '@/components/MembresiaModal.vue';

const router = useRouter();
const hoy = hoyISO();
const d = ref(null);
const modalSocio = ref(false);
const renovar = ref(null);

async function cargar() {
  const { data } = await api.get('/dashboard');
  d.value = data;
}
onMounted(cargar);

const kpis = computed(() => {
  const k = d.value.kpis;
  const lista = [
    { label: 'Socios con membresía vigente', valor: num(k.sociosActivos), icono: 'bi-people-fill', color: 'primary', to: '/socios' },
    { label: 'Ingresos registrados hoy', valor: num(k.asistenciasHoy), icono: 'bi-door-open-fill', color: 'info', to: '/recepcion' },
    { label: 'Por vencer / vencidos', valor: `${k.porVencer} / ${k.vencidos}`, icono: 'bi-hourglass-split', color: 'warning', to: '/socios?estado=por_vencer' },
  ];
  if (k.ingresosMes !== null) {
    lista.push({ label: `Cobrado este mes · hoy ${money(k.ingresosHoy)}`, valor: money(k.ingresosMes), icono: 'bi-cash-stack', color: 'success', to: '/cobros' });
  }
  return lista;
});

const serie = computed(() => d.value.serie.map((s) => ({
  etiqueta: `${DIAS_CORTOS[diaSemana(s.fecha) - 1]} ${s.fecha.slice(8)}`,
  etiquetaLarga: fecha(s.fecha),
  valor: s.asistencias,
})));
const totalSerie = computed(() => d.value.serie.reduce((a, s) => a + s.asistencias, 0));

const mensajeVence = (s) => `Hola ${s.nombre}! Te recordamos que tu plan "${s.plan}" en ${gym.nombre} vence el ${fecha(s.vence)}. ¡Te esperamos para renovarlo! 💪`;
const mensajeVencido = (s) => `Hola ${s.nombre}! Te extrañamos en ${gym.nombre}. Tu plan venció el ${fecha(s.vence)}, ¿lo renovamos? 💪`;
</script>
