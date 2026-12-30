<template>
  <div v-if="!s" class="text-center py-5"><div class="spinner-border text-primary"></div></div>

  <div v-else>
    <RouterLink to="/socios" class="small text-secondary d-inline-block mb-2 no-print"><i class="bi bi-arrow-left me-1"></i>Socios</RouterLink>

    <!-- Encabezado -->
    <div class="card p-3 p-md-4 mb-3">
      <div class="d-flex flex-wrap align-items-center gap-3">
        <span class="avatar lg">{{ iniciales(s) }}</span>
        <div class="flex-grow-1 min-w-0">
          <h1 class="h4 mb-1">{{ s.nombre }} {{ s.apellido }} <span v-if="s.cumpleHoy" title="¡Cumple años hoy!">🎂</span></h1>
          <div class="d-flex flex-wrap gap-2 align-items-center small text-secondary">
            <EstadoBadge :estado="s.resumen.estado" />
            <span v-if="s.resumen.plan">{{ s.resumen.plan }}</span>
            <span v-if="s.resumen.vence">· vence {{ fecha(s.resumen.vence) }}</span>
            <span v-if="s.saldo > 0" class="estado-badge bg-soft-danger"><i class="bi bi-exclamation-circle"></i>Debe {{ money(s.saldo) }}</span>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-2 no-print">
          <a v-if="s.telefono" :href="whatsapp(s.telefono)" target="_blank" rel="noopener" class="btn btn-light" title="WhatsApp"><i class="bi bi-whatsapp text-success"></i></a>
          <button class="btn btn-outline-secondary" @click="ingresar"><i class="bi bi-door-open me-1"></i>Ingreso</button>
          <button v-if="puede('recepcion')" class="btn btn-outline-secondary" @click="modalEditar = true"><i class="bi bi-pencil me-1"></i>Editar</button>
          <button v-if="puede('recepcion')" class="btn btn-primary" @click="modalMembresia = true"><i class="bi bi-cash-coin me-1"></i>Renovar / cobrar</button>
        </div>
      </div>
    </div>

    <ul class="nav nav-tabs mb-3 no-print">
      <li v-for="t in tabs" :key="t.id" class="nav-item">
        <button class="nav-link" :class="{ active: tab === t.id }" @click="tab = t.id">{{ t.label }}</button>
      </li>
    </ul>

    <!-- Resumen -->
    <div v-if="tab === 'resumen'" class="row g-3">
      <div class="col-lg-8">
        <div class="row g-3 mb-3">
          <div class="col-4"><div class="card kpi"><div><div class="kpi-value">{{ s.stats.asistenciasSemana }}</div><div class="kpi-label">Ingresos esta semana</div></div></div></div>
          <div class="col-4"><div class="card kpi"><div><div class="kpi-value">{{ s.stats.asistenciasMes }}</div><div class="kpi-label">Este mes</div></div></div></div>
          <div class="col-4"><div class="card kpi"><div><div class="kpi-value">{{ s.stats.totalAsistencias }}</div><div class="kpi-label">Totales</div></div></div></div>
        </div>
        <div class="card">
          <div class="card-header">Datos personales</div>
          <div class="card-body">
            <dl class="row mb-0 small">
              <template v-for="d in datos" :key="d.label">
                <dt class="col-sm-4 text-secondary fw-normal">{{ d.label }}</dt>
                <dd class="col-sm-8">{{ d.valor || '—' }}</dd>
              </template>
            </dl>
          </div>
        </div>
      </div>
      <div class="col-lg-4 d-flex flex-column gap-3">
        <div class="card">
          <div class="card-header"><span><i class="bi bi-heart-pulse text-danger me-2"></i>Salud</span></div>
          <div class="card-body small">
            <div class="d-flex justify-content-between mb-2">
              <span class="text-secondary">Apto médico</span>
              <span :class="aptoVencido ? 'text-danger fw-semibold' : 'text-success fw-semibold'">
                {{ s.aptoMedicoVence ? `${aptoVencido ? 'Venció' : 'Vence'} ${fecha(s.aptoMedicoVence)}` : 'No cargado' }}
              </span>
            </div>
            <div class="text-secondary mb-1">Observaciones</div>
            <p class="mb-2">{{ s.observaciones || 'Sin observaciones.' }}</p>
            <div class="text-secondary mb-1">Emergencias</div>
            <p class="mb-0">{{ s.contactoEmergencia || '—' }} {{ s.telefonoEmergencia ? `· ${s.telefonoEmergencia}` : '' }}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span><i class="bi bi-calendar-check text-primary me-2"></i>Próximas clases reservadas</span></div>
          <div v-if="!s.reservas.length" class="empty-state py-3 small">Sin reservas.</div>
          <div v-for="r in s.reservas" :key="r.id" class="list-row small">
            <span class="color-dot" :style="{ background: r.clase.actividad.color }"></span>
            <span class="flex-grow-1 fw-semibold">{{ r.clase.actividad.nombre }}</span>
            <span class="text-secondary">{{ fecha(r.fecha, { corta: true }) }} {{ r.clase.horaInicio }}</span>
          </div>
        </div>
        <!-- La baja es poco frecuente y pide confirmación: va como enlace discreto, no como botón rojo -->
        <div v-if="puede('recepcion')" class="no-print">
          <button v-if="s.activo" class="btn btn-sm btn-link text-secondary text-decoration-none px-1" @click="cambiarActivo(false)">
            <i class="bi bi-person-dash me-1"></i>Dar de baja al socio
          </button>
          <button v-else class="btn btn-outline-success w-100" @click="cambiarActivo(true)">
            <i class="bi bi-person-check me-1"></i>Reactivar socio
          </button>
        </div>
      </div>
    </div>

    <!-- Membresías y pagos -->
    <div v-if="tab === 'membresias'" class="d-flex flex-column gap-3">
      <div class="card">
        <div class="card-header">Membresías</div>
        <div v-if="!s.membresias.length" class="empty-state">Todavía no tiene membresías.</div>
        <div v-else class="table-responsive">
          <table class="table">
            <thead><tr><th>Plan</th><th class="col-oculta-sm">Desde</th><th>Hasta</th><th class="num col-oculta-sm">Precio</th><th class="num">Pagado</th><th></th></tr></thead>
            <tbody>
              <tr v-for="m in s.membresias" :key="m.id" :class="{ 'text-decoration-line-through text-secondary': m.estado === 'cancelada' }">
                <td class="fw-semibold">{{ m.plan.nombre }}<div v-if="m.notas" class="small text-secondary fw-normal">{{ m.notas }}</div></td>
                <td class="col-oculta-sm">{{ fecha(m.fechaInicio) }}</td>
                <td>{{ fecha(m.fechaFin) }}</td>
                <td class="num col-oculta-sm">{{ money(m.precio) }}</td>
                <td class="num" :class="{ 'text-danger': m.estado === 'activa' && m.pagado < m.precio }">{{ money(m.pagado) }}</td>
                <td class="text-end text-nowrap">
                  <template v-if="m.estado === 'activa'">
                    <button v-if="puede('recepcion') && m.pagado < m.precio" class="btn btn-sm btn-outline-primary me-1" @click="pagoMembresia = m">Cobrar saldo</button>
                    <button v-if="puede()" class="btn btn-sm btn-light me-1" title="Extender / congelar" @click="abrirExtender(m)"><i class="bi bi-calendar-plus"></i></button>
                    <button v-if="puede()" class="btn btn-sm btn-light" title="Anular membresía" @click="cancelarMembresia(m)"><i class="bi bi-x-lg"></i></button>
                  </template>
                  <span v-else class="small">Anulada</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          Pagos
          <button v-if="puede('recepcion')" class="btn btn-sm btn-light" @click="pagoSuelto = true"><i class="bi bi-plus-lg me-1"></i>Cobro suelto</button>
        </div>
        <div v-if="!s.pagos.length" class="empty-state">Sin pagos registrados.</div>
        <div v-else class="table-responsive">
          <table class="table">
            <thead><tr><th>Fecha</th><th>Concepto</th><th class="col-oculta-sm">Medio</th><th class="num">Monto</th></tr></thead>
            <tbody>
              <tr v-for="p in s.pagos" :key="p.id">
                <td class="small">{{ fechaHora(p.fecha) }}</td>
                <td>{{ p.concepto }}</td>
                <td class="small col-oculta-sm">{{ METODOS[p.metodo] }}</td>
                <td class="num fw-semibold">{{ money(p.monto) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Asistencias -->
    <div v-if="tab === 'asistencias'" class="card">
      <div class="card-header">Últimos ingresos</div>
      <div v-if="!s.asistencias.length" class="empty-state">Todavía no registró ingresos.</div>
      <div v-for="a in s.asistencias" :key="a.id" class="list-row small">
        <i class="bi bi-door-open text-secondary"></i>
        <span>{{ fechaLarga(hoyISO(new Date(a.fecha))) }}</span>
        <span class="ms-auto fw-semibold">{{ hora(a.fecha) }} h</span>
      </div>
    </div>

    <!-- Rutina -->
    <div v-if="tab === 'rutina'" class="card">
      <div class="card-header">
        <span>{{ s.rutina ? s.rutina.rutina.nombre : 'Rutina' }}</span>
        <div class="d-flex gap-2 no-print">
          <button v-if="s.rutina" class="btn btn-sm btn-light" @click="imprimir"><i class="bi bi-printer me-1"></i>Imprimir</button>
          <button v-if="puede('instructor')" class="btn btn-sm btn-primary" @click="abrirAsignar"><i class="bi bi-clipboard2-plus me-1"></i>{{ s.rutina ? 'Cambiar rutina' : 'Asignar rutina' }}</button>
        </div>
      </div>
      <div v-if="!s.rutina" class="empty-state"><i class="bi bi-clipboard2"></i>No tiene una rutina asignada.</div>
      <div v-else class="card-body">
        <p class="small text-secondary">
          Desde {{ fecha(s.rutina.fechaInicio) }}
          <template v-if="s.rutina.rutina.objetivo"> · {{ s.rutina.rutina.objetivo }}</template>
          <template v-if="s.rutina.notas"> · {{ s.rutina.notas }}</template>
        </p>
        <RutinaTabla :ejercicios="s.rutina.rutina.ejercicios" />
        <button v-if="puede('instructor')" class="btn btn-sm btn-link text-danger px-0 mt-2 no-print" @click="finalizarRutina">Finalizar rutina</button>
      </div>
    </div>

    <!-- Modales -->
    <SocioFormModal v-if="modalEditar" :socio="s" @cerrar="modalEditar = false" @guardado="modalEditar = false; cargar()" />
    <MembresiaModal v-if="modalMembresia" :socio="s" :plan-nombre="s.resumen.plan" @cerrar="modalMembresia = false" @guardado="modalMembresia = false; cargar()" />
    <PagoModal v-if="pagoMembresia" :membresia="pagoMembresia" @cerrar="pagoMembresia = null" @guardado="pagoMembresia = null; cargar()" />
    <PagoModal v-if="pagoSuelto" :socio="s" @cerrar="pagoSuelto = false" @guardado="pagoSuelto = false; cargar()" />

    <AppModal v-if="extender" titulo="Extender o congelar membresía" size="sm" @cerrar="extender = null">
      <p class="small text-secondary">Útil para congelar el plan por vacaciones o lesión: corré la fecha de vencimiento.</p>
      <label class="form-label">Nuevo vencimiento</label>
      <input v-model="extender.fechaFin" type="date" class="form-control mb-2" />
      <div class="d-flex gap-2">
        <button v-for="d in [7, 15, 30]" :key="d" class="btn btn-sm btn-light" @click="extender.fechaFin = sumarDiasISO(extender.original, d)">+{{ d }} días</button>
      </div>
      <template #footer>
        <button class="btn btn-light" @click="extender = null">Cancelar</button>
        <button class="btn btn-primary" @click="guardarExtender">Guardar</button>
      </template>
    </AppModal>

    <AppModal v-if="asignar" titulo="Asignar rutina" size="sm" @cerrar="asignar = null">
      <label class="form-label">Rutina</label>
      <select v-model="asignar.rutinaId" class="form-select mb-3">
        <option :value="null" disabled>Elegí una rutina</option>
        <option v-for="r in asignar.rutinas" :key="r.id" :value="r.id">{{ r.nombre }}{{ r.nivel ? ` · ${NIVELES[r.nivel]}` : '' }}</option>
      </select>
      <label class="form-label">Indicaciones para el socio</label>
      <input v-model="asignar.notas" class="form-control" maxlength="300" placeholder="Opcional" />
      <template #footer>
        <button class="btn btn-light" @click="asignar = null">Cancelar</button>
        <button class="btn btn-primary" :disabled="!asignar.rutinaId" @click="guardarAsignar">Asignar</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { gym } from '@/stores/gym';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { fecha, fechaHora, fechaLarga, hora, money, edad, iniciales, whatsapp, hoyISO, soloFecha, sumarDiasISO, METODOS, NIVELES } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';
import EstadoBadge from '@/components/EstadoBadge.vue';
import SocioFormModal from '@/components/SocioFormModal.vue';
import MembresiaModal from '@/components/MembresiaModal.vue';
import PagoModal from '@/components/PagoModal.vue';
import RutinaTabla from '@/components/RutinaTabla.vue';

const props = defineProps({ id: { type: String, required: true } });

const s = ref(null);
const tab = ref('resumen');
const modalEditar = ref(false);
const modalMembresia = ref(false);
const pagoMembresia = ref(null);
const pagoSuelto = ref(false);
const extender = ref(null);
const asignar = ref(null);

const tabs = computed(() => [
  { id: 'resumen', label: 'Resumen' },
  ...(puede('recepcion') ? [{ id: 'membresias', label: 'Membresías y pagos' }] : []),
  { id: 'asistencias', label: 'Asistencias' },
  { id: 'rutina', label: 'Rutina' },
]);

async function cargar() {
  const { data } = await api.get(`/socios/${props.id}`);
  s.value = data;
}
onMounted(cargar);

const aptoVencido = computed(() => !s.value.aptoMedicoVence || soloFecha(s.value.aptoMedicoVence) < hoyISO());

const datos = computed(() => [
  { label: 'DNI', valor: s.value.dni },
  { label: 'Teléfono', valor: s.value.telefono },
  { label: 'Email', valor: s.value.email },
  { label: 'Nacimiento', valor: s.value.fechaNacimiento ? `${fecha(s.value.fechaNacimiento)} (${edad(s.value.fechaNacimiento)} años)` : null },
  { label: 'Género', valor: s.value.genero },
  { label: 'Dirección', valor: s.value.direccion },
  { label: 'Objetivo', valor: s.value.objetivo },
  { label: 'Socio desde', valor: fecha(s.value.createdAt) },
]);

async function ingresar() {
  try {
    const { data } = await api.post('/asistencias', { socioId: s.value.id });
    toast(data.duplicado ? 'Ya tenía un ingreso registrado hoy' : 'Ingreso registrado');
    cargar();
  } catch (e) {
    if (e.response?.status === 409) {
      const motivos = e.response.data.evaluacion?.motivos?.join('. ') || 'No cumple las condiciones de acceso';
      if (await confirmar(`${motivos}. ¿Registrar el ingreso igualmente?`, { titulo: 'Ingreso no habilitado', textoOk: 'Permitir ingreso', peligro: true })) {
        await api.post('/asistencias', { socioId: s.value.id, forzar: true });
        toast('Ingreso registrado como excepción');
        cargar();
      }
    } else toastError(errorMsg(e));
  }
}

async function cambiarActivo(activo) {
  const msg = activo ? '¿Reactivar al socio?' : 'El socio dejará de aparecer en los listados y no podrá ingresar. Su historial se conserva.';
  if (!(await confirmar(msg, { titulo: activo ? 'Reactivar socio' : 'Dar de baja', textoOk: activo ? 'Reactivar' : 'Dar de baja', peligro: !activo }))) return;
  await api.patch(`/socios/${s.value.id}`, { activo });
  toast(activo ? 'Socio reactivado' : 'Socio dado de baja');
  cargar();
}

function abrirExtender(m) {
  extender.value = { id: m.id, original: soloFecha(m.fechaFin), fechaFin: soloFecha(m.fechaFin) };
}

async function guardarExtender() {
  try {
    await api.patch(`/membresias/${extender.value.id}`, { fechaFin: extender.value.fechaFin });
    toast('Vencimiento actualizado');
    extender.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function cancelarMembresia(m) {
  if (!(await confirmar(`Se anulará la membresía "${m.plan.nombre}". Los pagos registrados no se borran.`, { titulo: 'Anular membresía', textoOk: 'Anular', peligro: true }))) return;
  await api.post(`/membresias/${m.id}/cancelar`);
  toast('Membresía anulada');
  cargar();
}

async function abrirAsignar() {
  const { data } = await api.get('/rutinas');
  asignar.value = { rutinas: data, rutinaId: s.value.rutina?.rutinaId ?? null, notas: '' };
}

async function guardarAsignar() {
  try {
    await api.post(`/rutinas/${asignar.value.rutinaId}/asignar`, { socioId: s.value.id, notas: asignar.value.notas });
    toast('Rutina asignada');
    asignar.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function finalizarRutina() {
  if (!(await confirmar('¿Finalizar la rutina actual del socio?', { textoOk: 'Finalizar' }))) return;
  await api.post(`/rutinas/asignaciones/${s.value.rutina.id}/finalizar`);
  cargar();
}

function imprimir() {
  document.title = `Rutina ${s.value.nombre} ${s.value.apellido} · ${gym.nombre}`;
  window.print();
}
</script>
