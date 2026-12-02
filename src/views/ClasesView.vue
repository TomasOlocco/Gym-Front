<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Clases y horarios</h1>
        <p>Reservas por día y grilla semanal de actividades.</p>
      </div>
      <div class="btn-group">
        <button class="btn" :class="vista === 'agenda' ? 'btn-dark' : 'btn-light'" @click="vista = 'agenda'"><i class="bi bi-calendar-day me-1"></i>Agenda del día</button>
        <button class="btn" :class="vista === 'semana' ? 'btn-dark' : 'btn-light'" @click="vista = 'semana'; cargarSemana()"><i class="bi bi-calendar-week me-1"></i>Horario semanal</button>
      </div>
    </div>

    <!-- ── Agenda del día ── -->
    <div v-if="vista === 'agenda'" class="row g-3">
      <div class="col-lg-5">
        <div class="card">
          <div class="card-body d-flex align-items-center gap-2 border-bottom">
            <button class="btn btn-light" aria-label="Día anterior" @click="moverDia(-1)"><i class="bi bi-chevron-left"></i></button>
            <input v-model="fecha" type="date" class="form-control text-center" @change="cargarAgenda" />
            <button class="btn btn-light" aria-label="Día siguiente" @click="moverDia(1)"><i class="bi bi-chevron-right"></i></button>
            <button v-if="fecha !== hoy" class="btn btn-light" @click="fecha = hoy; cargarAgenda()">Hoy</button>
          </div>
          <div class="px-3 pt-2 small text-secondary">{{ fechaLarga(fecha) }}</div>
          <div v-if="!agenda.length" class="empty-state"><i class="bi bi-calendar-x"></i>No hay clases este día.</div>
          <button
            v-for="c in agenda" :key="c.id" type="button"
            class="list-row clickable w-100 border-0 text-start" :class="{ 'bg-soft-primary': claseSel?.id === c.id }"
            @click="elegirClase(c)"
          >
            <span class="fw-bold" style="width: 3rem">{{ c.horaInicio }}</span>
            <span class="color-dot" :style="{ background: c.actividad.color }"></span>
            <div class="flex-grow-1 lh-sm">
              <div class="fw-semibold">{{ c.actividad.nombre }}</div>
              <small class="text-secondary">{{ c.duracionMin }} min · {{ nombreCompleto(c.instructor) || 'Sin instructor' }}{{ c.sala ? ` · ${c.sala}` : '' }}</small>
            </div>
            <div class="text-end" style="width: 70px">
              <div class="small fw-semibold" :class="c.reservados >= c.cupo ? 'text-danger' : ''">{{ c.reservados }}/{{ c.cupo }}</div>
              <div class="hbar-track mt-1"><div class="hbar" :style="{ width: `${Math.min(100, (c.reservados / c.cupo) * 100)}%` }"></div></div>
            </div>
          </button>
        </div>
      </div>

      <div class="col-lg-7">
        <div v-if="!claseSel" class="card empty-state"><i class="bi bi-hand-index"></i>Elegí una clase para ver y gestionar las reservas.</div>
        <div v-else class="card">
          <div class="card-header">
            <span>
              <span class="color-dot me-2" :style="{ background: claseSel.actividad.color }"></span>
              {{ claseSel.actividad.nombre }} · {{ claseSel.horaInicio }}
            </span>
            <span class="small text-secondary">{{ reservasActivas.length }}/{{ claseSel.cupo }} lugares</span>
          </div>
          <div v-if="fecha >= hoy" class="card-body border-bottom">
            <SocioPicker
              ref="pickerReserva"
              limpiar-al-elegir
              :placeholder="reservasActivas.length >= claseSel.cupo ? 'Clase completa' : 'Agregar socio a la clase…'"
              @elegir="reservar"
            />
          </div>
          <div v-if="!reservas.length" class="empty-state py-4">Todavía no hay reservas.</div>
          <div v-for="r in reservas" :key="r.id" class="list-row" :class="{ 'opacity-50': r.estado === 'cancelada' }">
            <span class="avatar" style="width: 32px; height: 32px; font-size: 0.75rem">{{ iniciales(r.socio) }}</span>
            <RouterLink :to="`/socios/${r.socio.id}`" class="flex-grow-1 text-reset fw-semibold">{{ r.socio.apellido }}, {{ r.socio.nombre }}</RouterLink>
            <span class="estado-badge" :class="`bg-soft-${ESTADO_RESERVA[r.estado].clase}`">{{ ESTADO_RESERVA[r.estado].label }}</span>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-light" title="Asistió" :disabled="r.estado === 'asistio'" @click="cambiarEstado(r, 'asistio')"><i class="bi bi-check-lg text-success"></i></button>
              <button class="btn btn-light" title="Ausente" :disabled="r.estado === 'ausente'" @click="cambiarEstado(r, 'ausente')"><i class="bi bi-person-x text-warning"></i></button>
              <button class="btn btn-light" title="Cancelar reserva" :disabled="r.estado === 'cancelada'" @click="cambiarEstado(r, 'cancelada')"><i class="bi bi-x-lg text-danger"></i></button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Horario semanal ── -->
    <div v-else>
      <div v-if="puede()" class="d-flex flex-wrap gap-2 mb-3">
        <button class="btn btn-primary" @click="editarClase()"><i class="bi bi-plus-lg me-1"></i>Nueva clase</button>
        <button class="btn btn-outline-secondary" @click="modalActividades = true"><i class="bi bi-tags me-1"></i>Actividades</button>
      </div>
      <div class="semana-grid">
        <div v-for="(dia, i) in DIAS" :key="dia">
          <div class="fw-semibold small text-uppercase text-secondary mb-2">{{ dia }}</div>
          <div
            v-for="c in semana.filter((x) => x.diaSemana === i + 1)" :key="c.id"
            class="clase-card" :style="{ '--c': c.actividad.color }"
            @click="puede() ? editarClase(c) : null"
          >
            <div class="fw-bold">{{ c.horaInicio }} · {{ c.actividad.nombre }}</div>
            <div class="text-secondary">{{ c.duracionMin }} min · cupo {{ c.cupo }}</div>
            <div class="text-secondary text-truncate">{{ nombreCompleto(c.instructor) || 'Sin instructor' }}{{ c.sala ? ` · ${c.sala}` : '' }}</div>
          </div>
          <div v-if="!semana.some((x) => x.diaSemana === i + 1)" class="small text-secondary">—</div>
        </div>
      </div>
    </div>

    <!-- Modal clase -->
    <AppModal v-if="formClase" :titulo="formClase.id ? 'Editar clase' : 'Nueva clase'" @cerrar="formClase = null">
      <form id="form-clase" class="row g-3" @submit.prevent="guardarClase">
        <div class="col-md-6">
          <label class="form-label">Actividad *</label>
          <select v-model="formClase.actividadId" class="form-select" required>
            <option v-for="a in actividades.filter((x) => x.activo)" :key="a.id" :value="a.id">{{ a.nombre }}</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label">Instructor</label>
          <select v-model="formClase.instructorId" class="form-select">
            <option :value="null">Sin asignar</option>
            <option v-for="u in instructores" :key="u.id" :value="u.id">{{ nombreCompleto(u) }}</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label">Día *</label>
          <select v-model.number="formClase.diaSemana" class="form-select" required>
            <option v-for="(d, i) in DIAS" :key="d" :value="i + 1">{{ d }}</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label">Hora *</label>
          <input v-model="formClase.horaInicio" type="time" class="form-control" required />
        </div>
        <div class="col-md-4">
          <label class="form-label">Duración (min) *</label>
          <input v-model.number="formClase.duracionMin" type="number" min="10" step="5" class="form-control" required />
        </div>
        <div class="col-md-6">
          <label class="form-label">Cupo *</label>
          <input v-model.number="formClase.cupo" type="number" min="1" class="form-control" required />
        </div>
        <div class="col-md-6">
          <label class="form-label">Sala</label>
          <input v-model="formClase.sala" class="form-control" maxlength="60" />
        </div>
      </form>
      <template #footer>
        <button v-if="formClase.id" class="btn btn-outline-danger me-auto" @click="eliminarClase">Eliminar</button>
        <button class="btn btn-light" @click="formClase = null">Cancelar</button>
        <button class="btn btn-primary" form="form-clase">Guardar</button>
      </template>
    </AppModal>

    <!-- Modal actividades -->
    <AppModal v-if="modalActividades" titulo="Actividades" @cerrar="modalActividades = false">
      <div v-for="a in actividades" :key="a.id" class="d-flex align-items-center gap-2 mb-2">
        <input v-model="a.color" type="color" class="form-control form-control-color" @change="guardarActividad(a)" />
        <input v-model="a.nombre" class="form-control" maxlength="60" @change="guardarActividad(a)" />
        <div class="form-check form-switch mb-0" title="Activa">
          <input v-model="a.activo" class="form-check-input" type="checkbox" @change="guardarActividad(a)" />
        </div>
      </div>
      <form class="d-flex gap-2 mt-3 pt-3 border-top" @submit.prevent="crearActividad">
        <input v-model="nuevaActividad.color" type="color" class="form-control form-control-color" />
        <input v-model="nuevaActividad.nombre" class="form-control" placeholder="Nueva actividad (ej: Crossfit)" required maxlength="60" />
        <button class="btn btn-primary">Agregar</button>
      </form>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { DIAS, fechaLarga, hoyISO, sumarDiasISO, iniciales, nombreCompleto } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';
import SocioPicker from '@/components/SocioPicker.vue';

const ESTADO_RESERVA = {
  reservada: { label: 'Reservada', clase: 'info' },
  asistio: { label: 'Asistió', clase: 'success' },
  ausente: { label: 'Ausente', clase: 'warning' },
  cancelada: { label: 'Cancelada', clase: 'secondary' },
};

const route = useRoute();
const hoy = hoyISO();
const vista = ref('agenda');
const fecha = ref(/^\d{4}-\d{2}-\d{2}$/.test(route.query.fecha || '') ? route.query.fecha : hoy);
const agenda = ref([]);
const claseSel = ref(null);
const reservas = ref([]);
const semana = ref([]);
const actividades = ref([]);
const instructores = ref([]);
const formClase = ref(null);
const modalActividades = ref(false);
const nuevaActividad = reactive({ nombre: '', color: '#1971C2' });

const reservasActivas = computed(() => reservas.value.filter((r) => r.estado !== 'cancelada'));

async function cargarAgenda() {
  const { data } = await api.get('/clases/agenda', { params: { fecha: fecha.value } });
  agenda.value = data.clases;
  const preId = Number(route.query.clase) || claseSel.value?.id;
  const sel = agenda.value.find((c) => c.id === preId);
  if (sel) elegirClase(sel);
  else {
    claseSel.value = null;
    reservas.value = [];
  }
}

function moverDia(d) {
  fecha.value = sumarDiasISO(fecha.value, d);
  cargarAgenda();
}

async function elegirClase(c) {
  claseSel.value = c;
  const { data } = await api.get(`/clases/${c.id}/reservas`, { params: { fecha: fecha.value } });
  reservas.value = data;
}

async function refrescarClase() {
  const id = claseSel.value.id;
  await cargarAgenda();
  const c = agenda.value.find((x) => x.id === id);
  if (c) await elegirClase(c);
}

async function reservar(socio) {
  try {
    await api.post(`/clases/${claseSel.value.id}/reservas`, { socioId: socio.id, fecha: fecha.value });
    toast(`${socio.nombre} agregado/a a la clase`);
    refrescarClase();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function cambiarEstado(r, estado) {
  try {
    await api.patch(`/clases/reservas/${r.id}`, { estado });
    refrescarClase();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function cargarSemana() {
  const [c, a] = await Promise.all([api.get('/clases'), api.get('/clases/actividades')]);
  semana.value = c.data;
  actividades.value = a.data;
}

async function editarClase(c) {
  if (!instructores.value.length) instructores.value = (await api.get('/usuarios/instructores')).data;
  formClase.value = c
    ? { id: c.id, actividadId: c.actividadId, instructorId: c.instructorId, diaSemana: c.diaSemana, horaInicio: c.horaInicio, duracionMin: c.duracionMin, cupo: c.cupo, sala: c.sala || '' }
    : { actividadId: actividades.value.find((a) => a.activo)?.id, instructorId: null, diaSemana: 1, horaInicio: '19:00', duracionMin: 60, cupo: 20, sala: '' };
}

async function guardarClase() {
  const { id, ...datos } = formClase.value;
  try {
    if (id) await api.patch(`/clases/${id}`, datos);
    else await api.post('/clases', datos);
    toast('Clase guardada');
    formClase.value = null;
    cargarSemana();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function eliminarClase() {
  if (!(await confirmar('La clase dejará de aparecer en el horario. Las reservas pasadas se conservan.', { titulo: 'Eliminar clase', textoOk: 'Eliminar', peligro: true }))) return;
  await api.delete(`/clases/${formClase.value.id}`);
  formClase.value = null;
  cargarSemana();
}

async function guardarActividad(a) {
  try {
    await api.patch(`/clases/actividades/${a.id}`, { nombre: a.nombre, color: a.color, activo: a.activo });
    cargarSemana();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function crearActividad() {
  try {
    await api.post('/clases/actividades', nuevaActividad);
    nuevaActividad.nombre = '';
    cargarSemana();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

onMounted(() => {
  cargarAgenda();
  cargarSemana();
});
</script>
