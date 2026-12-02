<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Recepción</h1>
        <p>Escribí el DNI y presioná Enter, o buscá al socio por nombre.</p>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-xl-7">
        <div class="card p-3 p-md-4 mb-3">
          <SocioPicker
            ref="picker"
            autofocus
            enter-dni
            limpiar-al-elegir
            input-class="checkin-input"
            placeholder="DNI o nombre del socio"
            @dni="ingresarPorDni"
            @elegir="consultar"
          />
        </div>

        <div v-if="cargando" class="text-center py-5"><div class="spinner-border text-primary"></div></div>

        <div v-else-if="ev" class="card checkin-result p-4" :class="ev.permitido || registrado ? 'ok' : 'bloqueado'">
          <div class="d-flex align-items-start gap-3 mb-3">
            <span class="avatar lg">{{ iniciales(ev.socio) }}</span>
            <div class="flex-grow-1 min-w-0">
              <h2 class="h4 mb-1">{{ ev.socio.nombre }} {{ ev.socio.apellido }}</h2>
              <div class="text-secondary small">
                {{ ev.socio.dni ? `DNI ${ev.socio.dni}` : 'Sin DNI' }}
                · {{ ev.membresia.plan || 'Sin plan' }}
                <template v-if="ev.membresia.vence"> · vence {{ fecha(ev.membresia.vence) }}</template>
              </div>
              <div class="mt-2 d-flex flex-wrap gap-2">
                <EstadoBadge :estado="ev.membresia.estado" />
                <span v-if="ev.membresia.accesosSemana" class="estado-badge bg-soft-info">
                  <i class="bi bi-calendar-check"></i>{{ ev.asistenciasSemana }}/{{ ev.membresia.accesosSemana }} esta semana
                </span>
              </div>
            </div>
            <div class="text-end">
              <div v-if="registrado" class="text-success fw-bold fs-5"><i class="bi bi-check-circle-fill me-1"></i>{{ duplicado ? 'Ya ingresó hoy' : 'Ingreso registrado' }}</div>
              <div v-else-if="ev.permitido" class="text-success fw-bold fs-5"><i class="bi bi-check-circle-fill me-1"></i>Puede ingresar</div>
              <div v-else class="text-danger fw-bold fs-5"><i class="bi bi-x-octagon-fill me-1"></i>No habilitado</div>
              <small v-if="registrado" class="text-secondary">{{ hora(ev.asistencia.fecha) }} h</small>
            </div>
          </div>

          <div v-for="m in ev.motivos" :key="m" class="alert alert-danger py-2 mb-2 small"><i class="bi bi-x-circle me-2"></i>{{ m }}</div>
          <div v-for="a in ev.alertas" :key="a" class="alert alert-warning py-2 mb-2 small"><i class="bi bi-exclamation-triangle me-2"></i>{{ a }}</div>
          <div v-if="ev.socio.observaciones" class="alert alert-light border py-2 mb-2 small">
            <i class="bi bi-heart-pulse me-2 text-danger"></i><strong>Salud:</strong> {{ ev.socio.observaciones }}
          </div>

          <div class="d-flex flex-wrap gap-2 mt-3">
            <template v-if="!registrado">
              <button v-if="ev.permitido" class="btn btn-success btn-lg" :disabled="enviando" @click="registrar(false)">
                <i class="bi bi-door-open me-1"></i>Registrar ingreso
              </button>
              <button v-else class="btn btn-outline-danger" :disabled="enviando" @click="registrar(true)">
                Permitir igual (excepción)
              </button>
            </template>
            <button v-if="puede('recepcion') && ['vencido', 'por_vencer', 'sin_plan', 'baja'].includes(ev.membresia.estado)" class="btn btn-primary" @click="renovar = true">
              <i class="bi bi-cash-coin me-1"></i>Renovar / cobrar
            </button>
            <button v-if="puede('recepcion') && ev.saldo > 0" class="btn btn-outline-primary" @click="cobrarSaldo">
              Cobrar saldo {{ money(ev.saldo) }}
            </button>
            <RouterLink :to="`/socios/${ev.socio.id}`" class="btn btn-light ms-auto">Ver ficha</RouterLink>
          </div>
        </div>

        <div v-else class="card empty-state">
          <i class="bi bi-person-badge"></i>
          El resultado del control de acceso aparece acá.
        </div>
      </div>

      <div class="col-xl-5">
        <div class="card">
          <div class="card-header">
            <span><i class="bi bi-clock-history me-2 text-primary"></i>Ingresos de hoy</span>
            <span class="badge bg-soft-primary">{{ ingresos.length }}</span>
          </div>
          <div v-if="!ingresos.length" class="empty-state py-4"><i class="bi bi-door-closed"></i>Todavía no ingresó nadie hoy.</div>
          <div style="max-height: 70vh; overflow-y: auto">
            <div v-for="a in ingresos" :key="a.id" class="list-row">
              <span class="text-secondary small fw-semibold" style="width: 3rem">{{ hora(a.fecha) }}</span>
              <RouterLink :to="`/socios/${a.socio.id}`" class="flex-grow-1 text-reset fw-semibold text-truncate">
                {{ a.socio.apellido }}, {{ a.socio.nombre }}
              </RouterLink>
              <small class="text-secondary d-none d-md-inline">{{ a.usuario?.nombre }}</small>
              <button v-if="puede('recepcion')" class="btn btn-sm btn-link text-secondary" title="Deshacer ingreso" @click="deshacer(a)">
                <i class="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <MembresiaModal v-if="renovar" :socio="ev.socio" :plan-nombre="ev.membresia.plan" @cerrar="renovar = false" @guardado="renovar = false; consultar(ev.socio)" />
    <PagoModal v-if="pagoSaldo" :membresia="pagoSaldo" @cerrar="pagoSaldo = null" @guardado="pagoSaldo = null; consultar(ev.socio)" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { fecha, hora, iniciales, money } from '@/utils/format';
import SocioPicker from '@/components/SocioPicker.vue';
import EstadoBadge from '@/components/EstadoBadge.vue';
import MembresiaModal from '@/components/MembresiaModal.vue';
import PagoModal from '@/components/PagoModal.vue';

const picker = ref(null);
const ev = ref(null);
const cargando = ref(false);
const enviando = ref(false);
const registrado = ref(false);
const duplicado = ref(false);
const ingresos = ref([]);
const renovar = ref(false);
const pagoSaldo = ref(null);

async function cargarIngresos() {
  const { data } = await api.get('/asistencias');
  ingresos.value = data.asistencias;
}
onMounted(cargarIngresos);

function mostrarResultado(data) {
  ev.value = data;
  registrado.value = Boolean(data.asistencia);
  duplicado.value = Boolean(data.duplicado);
}

/** Ingreso rápido por DNI: si está habilitado se registra directamente. */
async function ingresarPorDni(dni) {
  cargando.value = true;
  try {
    const { data } = await api.post('/asistencias', { dni });
    mostrarResultado(data);
    if (!data.duplicado) toast(`Bienvenido/a ${data.socio.nombre}`);
    cargarIngresos();
  } catch (e) {
    if (e.response?.status === 409 && e.response.data.evaluacion) mostrarResultado(e.response.data.evaluacion);
    else {
      ev.value = null;
      toastError(errorMsg(e));
    }
  } finally {
    cargando.value = false;
    picker.value?.focus();
  }
}

/** Búsqueda por nombre: primero muestra el estado, el ingreso se confirma con el botón. */
async function consultar(socio) {
  cargando.value = true;
  try {
    const { data } = await api.get(`/socios/${socio.id}/acceso`);
    mostrarResultado({ ...data, asistencia: data.ingresoHoy, duplicado: Boolean(data.ingresoHoy) });
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    cargando.value = false;
  }
}

async function registrar(forzar) {
  if (forzar && !(await confirmar('El socio no cumple las condiciones de acceso. ¿Registrar el ingreso igualmente?', { textoOk: 'Permitir ingreso', peligro: true }))) return;
  enviando.value = true;
  try {
    const { data } = await api.post('/asistencias', { socioId: ev.value.socio.id, forzar });
    mostrarResultado(data);
    toast('Ingreso registrado');
    cargarIngresos();
    picker.value?.focus();
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    enviando.value = false;
  }
}

async function deshacer(a) {
  if (!(await confirmar(`¿Eliminar el ingreso de ${a.socio.nombre} ${a.socio.apellido} de las ${hora(a.fecha)}?`, { textoOk: 'Eliminar', peligro: true }))) return;
  try {
    await api.delete(`/asistencias/${a.id}`);
    if (ev.value?.socio.id === a.socio.id) ev.value = null;
    cargarIngresos();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function cobrarSaldo() {
  const { data } = await api.get(`/socios/${ev.value.socio.id}`);
  pagoSaldo.value = data.membresias.find((m) => m.estado === 'activa' && m.precio - m.pagado > 0.5) || null;
  if (!pagoSaldo.value) toastError('No se encontró la membresía con saldo');
}
</script>
