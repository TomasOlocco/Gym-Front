<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Equipamiento</h1>
        <p>Máquinas, cardio y accesorios con su estado y mantenimiento.</p>
      </div>
      <button v-if="puede()" class="btn btn-primary" @click="editar()"><i class="bi bi-plus-lg me-1"></i>Nuevo equipo</button>
    </div>

    <div class="row g-3 mb-3">
      <div v-for="(info, k) in ESTADOS_EQUIPO" :key="k" class="col-4">
        <button class="card kpi w-100 text-start" :class="{ 'border-dark': filtroEstado === k }" @click="filtroEstado = filtroEstado === k ? '' : k">
          <span class="kpi-icon" :class="`bg-soft-${info.clase}`"><i class="bi" :class="info.icono"></i></span>
          <div><div class="kpi-value">{{ equipos.filter((e) => e.estado === k).length }}</div><div class="kpi-label">{{ info.label }}</div></div>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="filtros-bar border-bottom">
        <div class="chip-filtros">
          <button class="btn" :class="!tipo ? 'btn-dark' : 'btn-light'" @click="tipo = ''">Todos</button>
          <button v-for="(l, k) in TIPOS_EQUIPO" :key="k" class="btn" :class="tipo === k ? 'btn-dark' : 'btn-light'" @click="tipo = k">{{ l }}</button>
        </div>
        <div class="form-check form-switch ms-auto mb-0 align-self-center">
          <input id="servicePend" v-model="soloService" class="form-check-input" type="checkbox" />
          <label class="form-check-label small" for="servicePend">Service vencido o próximo (7 días)</label>
        </div>
      </div>
      <div v-if="!filtrados.length" class="empty-state"><i class="bi bi-gear"></i>No hay equipos para mostrar.</div>
      <div v-else class="table-responsive">
        <table class="table table-hover">
          <thead><tr><th>Equipo</th><th class="col-oculta-md">Zona</th><th class="text-center col-oculta-sm">Cant.</th><th>Estado</th><th class="col-oculta-sm">Próximo service</th><th class="col-oculta-md">Último service</th><th></th></tr></thead>
          <tbody>
            <tr v-for="e in filtrados" :key="e.id">
              <td>
                <div class="fw-semibold">{{ e.nombre }}</div>
                <small class="text-secondary">{{ TIPOS_EQUIPO[e.tipo] }}{{ e.marca ? ` · ${e.marca}` : '' }}{{ e.modelo ? ` ${e.modelo}` : '' }}</small>
              </td>
              <td class="small col-oculta-md">{{ e.zona || '—' }}</td>
              <td class="text-center col-oculta-sm">{{ e.cantidad }}</td>
              <td>
                <select v-if="puede('instructor')" class="form-select form-select-sm" style="width: auto" :value="e.estado" @change="cambiarEstado(e, $event.target.value)">
                  <option v-for="(info, k) in ESTADOS_EQUIPO" :key="k" :value="k">{{ info.label }}</option>
                </select>
                <EstadoBadge v-else :estado="e.estado" tipo="equipo" />
              </td>
              <td class="small col-oculta-sm" :class="claseService(e)">{{ e.proximoMantenimiento ? fecha(e.proximoMantenimiento) : '—' }}</td>
              <td class="small text-secondary col-oculta-md">{{ e.ultimoMantenimiento ? fecha(e.ultimoMantenimiento.fecha) : '—' }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-light" title="Historial" @click="verHistorial(e)"><i class="bi bi-clock-history"></i></button>
                <button v-if="puede('instructor')" class="btn btn-sm btn-light ms-1" title="Registrar mantenimiento" @click="nuevoMant(e)"><i class="bi bi-wrench-adjustable"></i></button>
                <button v-if="puede()" class="btn btn-sm btn-light ms-1" title="Editar" @click="editar(e)"><i class="bi bi-pencil"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Alta / edición -->
    <AppModal v-if="form" :titulo="form.id ? 'Editar equipo' : 'Nuevo equipo'" size="lg" @cerrar="form = null">
      <form id="form-equipo" class="row g-3" @submit.prevent="guardar">
        <div class="col-md-6"><label class="form-label">Nombre *</label><input v-model="form.nombre" class="form-control" required maxlength="80" /></div>
        <div class="col-md-3">
          <label class="form-label">Tipo</label>
          <select v-model="form.tipo" class="form-select"><option v-for="(l, k) in TIPOS_EQUIPO" :key="k" :value="k">{{ l }}</option></select>
        </div>
        <div class="col-md-3"><label class="form-label">Cantidad</label><input v-model.number="form.cantidad" type="number" min="1" class="form-control" /></div>
        <div class="col-md-4"><label class="form-label">Marca</label><input v-model="form.marca" class="form-control" maxlength="60" /></div>
        <div class="col-md-4"><label class="form-label">Modelo</label><input v-model="form.modelo" class="form-control" maxlength="60" /></div>
        <div class="col-md-4"><label class="form-label">N° de serie</label><input v-model="form.numeroSerie" class="form-control" maxlength="60" /></div>
        <div class="col-md-4"><label class="form-label">Zona / sala</label><input v-model="form.zona" class="form-control" maxlength="60" list="zonas" /><datalist id="zonas"><option v-for="z in zonas" :key="z" :value="z" /></datalist></div>
        <div class="col-md-4"><label class="form-label">Fecha de compra</label><input v-model="form.fechaCompra" type="date" class="form-control" /></div>
        <div class="col-md-4"><label class="form-label">Costo de compra</label><input v-model.number="form.costoCompra" type="number" min="0" class="form-control" /></div>
        <div class="col-md-6">
          <label class="form-label">Service preventivo cada (días)</label>
          <input v-model.number="form.frecuenciaMantDias" type="number" min="1" class="form-control" placeholder="Sin service programado" />
        </div>
        <div class="col-md-6"><label class="form-label">Próximo service</label><input v-model="form.proximoMantenimiento" type="date" class="form-control" /></div>
        <div class="col-12"><label class="form-label">Notas</label><textarea v-model="form.notas" class="form-control" rows="2" maxlength="1000"></textarea></div>
      </form>
      <template #footer>
        <button v-if="form.id" class="btn btn-outline-danger me-auto" @click="darDeBaja">Dar de baja</button>
        <button class="btn btn-light" @click="form = null">Cancelar</button>
        <button class="btn btn-primary" form="form-equipo">Guardar</button>
      </template>
    </AppModal>

    <!-- Mantenimiento -->
    <AppModal v-if="mant" :titulo="`Mantenimiento · ${mant.equipo.nombre}`" @cerrar="mant = null">
      <form id="form-mant" class="row g-3" @submit.prevent="guardarMant">
        <div class="col-md-6"><label class="form-label">Fecha</label><input v-model="mant.fecha" type="date" class="form-control" :max="hoy" /></div>
        <div class="col-md-6">
          <label class="form-label">Tipo</label>
          <select v-model="mant.tipo" class="form-select"><option value="preventivo">Preventivo</option><option value="correctivo">Correctivo (reparación)</option></select>
        </div>
        <div class="col-12"><label class="form-label">Trabajo realizado *</label><textarea v-model="mant.descripcion" class="form-control" rows="2" required maxlength="500"></textarea></div>
        <div class="col-md-6"><label class="form-label">Responsable / técnico</label><input v-model="mant.responsable" class="form-control" maxlength="80" /></div>
        <div class="col-md-6">
          <label class="form-label">Costo</label>
          <div class="input-group"><span class="input-group-text">$</span><input v-model.number="mant.costo" type="number" min="0" class="form-control" /></div>
          <small class="text-secondary">Se registra automáticamente como gasto.</small>
        </div>
        <div class="col-12">
          <label class="form-label">Estado del equipo después del trabajo</label>
          <select v-model="mant.estado" class="form-select"><option v-for="(info, k) in ESTADOS_EQUIPO" :key="k" :value="k">{{ info.label }}</option></select>
        </div>
      </form>
      <template #footer>
        <button class="btn btn-light" @click="mant = null">Cancelar</button>
        <button class="btn btn-primary" form="form-mant">Registrar</button>
      </template>
    </AppModal>

    <!-- Historial -->
    <AppModal v-if="historial" :titulo="`Historial · ${historial.nombre}`" @cerrar="historial = null">
      <div v-if="historial.notas" class="alert alert-light border small">{{ historial.notas }}</div>
      <div v-if="!historial.mantenimientos.length" class="empty-state py-3">Sin mantenimientos registrados.</div>
      <div v-for="m in historial.mantenimientos" :key="m.id" class="border-bottom py-2">
        <div class="d-flex justify-content-between">
          <span class="fw-semibold">{{ fecha(m.fecha) }} · {{ m.tipo === 'preventivo' ? 'Preventivo' : 'Correctivo' }}</span>
          <span v-if="m.costo" class="fw-semibold">{{ money(m.costo) }}</span>
        </div>
        <div class="small">{{ m.descripcion }}</div>
        <small v-if="m.responsable" class="text-secondary">{{ m.responsable }}</small>
      </div>
      <div v-if="historial.ejercicios.length" class="small text-secondary mt-3">
        Usado en: {{ historial.ejercicios.map((e) => e.nombre).join(', ') }}
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { fecha, money, hoyISO, sumarDiasISO, soloFecha, ESTADOS_EQUIPO, TIPOS_EQUIPO } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';
import EstadoBadge from '@/components/EstadoBadge.vue';

const hoy = hoyISO();
const equipos = ref([]);
const tipo = ref('');
const filtroEstado = ref('');
const soloService = ref(false);
const form = ref(null);
const mant = ref(null);
const historial = ref(null);

const zonas = computed(() => [...new Set(equipos.value.map((e) => e.zona).filter(Boolean))]);
const filtrados = computed(() => equipos.value.filter((e) => {
  if (tipo.value && e.tipo !== tipo.value) return false;
  if (filtroEstado.value && e.estado !== filtroEstado.value) return false;
  if (soloService.value && !(e.proximoMantenimiento && soloFecha(e.proximoMantenimiento) <= sumarDiasISO(hoy, 7))) return false;
  return true;
}));

function claseService(e) {
  if (!e.proximoMantenimiento) return '';
  const f = soloFecha(e.proximoMantenimiento);
  if (f < hoy) return 'text-danger fw-semibold';
  if (f <= sumarDiasISO(hoy, 7)) return 'text-warning fw-semibold';
  return '';
}

async function cargar() {
  equipos.value = (await api.get('/equipos')).data;
}

function editar(e) {
  const campos = ['nombre', 'tipo', 'cantidad', 'marca', 'modelo', 'numeroSerie', 'zona', 'costoCompra', 'frecuenciaMantDias', 'notas'];
  form.value = e
    ? { id: e.id, ...Object.fromEntries(campos.map((c) => [c, e[c] ?? ''])), fechaCompra: soloFecha(e.fechaCompra), proximoMantenimiento: soloFecha(e.proximoMantenimiento) }
    : { nombre: '', tipo: 'maquina', cantidad: 1, marca: '', modelo: '', numeroSerie: '', zona: '', fechaCompra: '', costoCompra: '', frecuenciaMantDias: '', proximoMantenimiento: '', notas: '' };
}

async function guardar() {
  const { id, ...datos } = form.value;
  try {
    if (id) await api.patch(`/equipos/${id}`, datos);
    else await api.post('/equipos', datos);
    toast('Equipo guardado');
    form.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function darDeBaja() {
  if (!(await confirmar('El equipo dejará de figurar en el inventario.', { titulo: 'Dar de baja', textoOk: 'Dar de baja', peligro: true }))) return;
  await api.patch(`/equipos/${form.value.id}`, { activo: false });
  form.value = null;
  cargar();
}

async function cambiarEstado(e, estado) {
  try {
    await api.patch(`/equipos/${e.id}`, { estado });
    e.estado = estado;
    toast(`${e.nombre}: ${ESTADOS_EQUIPO[estado].label.toLowerCase()}`);
  } catch (err) {
    toastError(errorMsg(err));
  }
}

function nuevoMant(e) {
  mant.value = { equipo: e, fecha: hoy, tipo: e.estado === 'operativo' ? 'preventivo' : 'correctivo', descripcion: '', responsable: '', costo: null, estado: 'operativo' };
}

async function guardarMant() {
  const { equipo, ...datos } = mant.value;
  try {
    await api.post(`/equipos/${equipo.id}/mantenimientos`, datos);
    toast('Mantenimiento registrado');
    mant.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function verHistorial(e) {
  historial.value = (await api.get(`/equipos/${e.id}`)).data;
}

onMounted(cargar);
</script>
