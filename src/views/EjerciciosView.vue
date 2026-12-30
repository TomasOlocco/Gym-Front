<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Ejercicios</h1>
        <p>Biblioteca usada para armar las rutinas.</p>
      </div>
      <button v-if="puede('instructor')" class="btn btn-primary" @click="abrir()"><i class="bi bi-plus-lg me-1"></i>Nuevo ejercicio</button>
    </div>

    <div class="card">
      <div class="filtros-bar border-bottom">
        <div class="chip-filtros">
          <button class="btn" :class="!grupo ? 'btn-dark' : 'btn-light'" @click="grupo = ''">Todos</button>
          <button v-for="g in grupos" :key="g" class="btn" :class="grupo === g ? 'btn-dark' : 'btn-light'" @click="grupo = g">{{ g }}</button>
        </div>
        <div class="buscador ms-sm-auto" style="max-width: 260px">
          <i class="bi bi-search"></i>
          <input v-model="texto" type="search" class="form-control" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" />
        </div>
      </div>
      <div v-if="!filtrados.length" class="empty-state"><i class="bi bi-search"></i>No hay ejercicios para mostrar.</div>
      <div v-else class="table-responsive">
        <table class="table table-hover">
          <thead><tr><th>Ejercicio</th><th>Grupo</th><th class="col-oculta-sm">Equipo / máquina</th><th></th></tr></thead>
          <tbody>
            <tr v-for="e in filtrados" :key="e.id">
              <td>
                <div class="fw-semibold">{{ e.nombre }}</div>
                <small v-if="e.descripcion" class="text-secondary text-truncate-2">{{ e.descripcion }}</small>
              </td>
              <td><span class="estado-badge bg-soft-secondary">{{ e.grupoMuscular }}</span></td>
              <td class="small col-oculta-sm">
                {{ e.equipo?.nombre || '—' }}
                <EstadoBadge v-if="e.equipo && e.equipo.estado !== 'operativo'" :estado="e.equipo.estado" tipo="equipo" class="ms-1" />
              </td>
              <td class="text-end text-nowrap">
                <a v-if="e.videoUrl" :href="e.videoUrl" target="_blank" rel="noopener" class="btn btn-sm btn-light" title="Ver video"><i class="bi bi-play-btn"></i></a>
                <button v-if="puede('instructor')" class="btn btn-sm btn-light ms-1" title="Editar" @click="abrir(e)"><i class="bi bi-pencil"></i></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-if="form" :titulo="form.id ? 'Editar ejercicio' : 'Nuevo ejercicio'" @cerrar="form = null">
      <form id="form-ej" class="row g-3" @submit.prevent="guardar">
        <div class="col-md-7">
          <label class="form-label">Nombre *</label>
          <input v-model="form.nombre" class="form-control" required maxlength="80" />
        </div>
        <div class="col-md-5">
          <label class="form-label">Grupo muscular *</label>
          <input v-model="form.grupoMuscular" class="form-control" required maxlength="40" list="grupos" />
          <datalist id="grupos"><option v-for="g in GRUPOS_MUSCULARES" :key="g" :value="g" /></datalist>
        </div>
        <div class="col-12">
          <label class="form-label">Equipo / máquina</label>
          <select v-model="form.equipoId" class="form-select">
            <option :value="null">Ninguno (peso corporal)</option>
            <option v-for="q in equipos" :key="q.id" :value="q.id">{{ q.nombre }}</option>
          </select>
        </div>
        <div class="col-12">
          <label class="form-label">Descripción / técnica</label>
          <textarea v-model="form.descripcion" class="form-control" rows="3" maxlength="1000"></textarea>
        </div>
        <div class="col-12">
          <label class="form-label">Link a video</label>
          <input v-model="form.videoUrl" type="url" class="form-control" placeholder="https://…" />
        </div>
      </form>
      <template #footer>
        <button v-if="form.id" class="btn btn-outline-danger me-auto" @click="archivar">Eliminar</button>
        <button class="btn btn-light" @click="form = null">Cancelar</button>
        <button class="btn btn-primary" form="form-ej">Guardar</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { GRUPOS_MUSCULARES } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';
import EstadoBadge from '@/components/EstadoBadge.vue';

const ejercicios = ref([]);
const equipos = ref([]);
const grupo = ref('');
const texto = ref('');
const form = ref(null);

const grupos = computed(() => [...new Set(ejercicios.value.map((e) => e.grupoMuscular))].sort());
const filtrados = computed(() => {
  const t = texto.value.trim().toLowerCase();
  return ejercicios.value.filter((e) => (!grupo.value || e.grupoMuscular === grupo.value) && (!t || e.nombre.toLowerCase().includes(t)));
});

async function cargar() {
  ejercicios.value = (await api.get('/ejercicios')).data;
}

async function abrir(e) {
  if (!equipos.value.length) equipos.value = (await api.get('/equipos')).data;
  form.value = e
    ? { id: e.id, nombre: e.nombre, grupoMuscular: e.grupoMuscular, equipoId: e.equipoId, descripcion: e.descripcion || '', videoUrl: e.videoUrl || '' }
    : { nombre: '', grupoMuscular: grupo.value || '', equipoId: null, descripcion: '', videoUrl: '' };
}

async function guardar() {
  const { id, ...datos } = form.value;
  try {
    if (id) await api.patch(`/ejercicios/${id}`, datos);
    else await api.post('/ejercicios', datos);
    toast('Ejercicio guardado');
    form.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function archivar() {
  if (!(await confirmar('El ejercicio dejará de aparecer en la biblioteca. Las rutinas que ya lo usan no cambian.', { textoOk: 'Eliminar', peligro: true }))) return;
  await api.patch(`/ejercicios/${form.value.id}`, { activo: false });
  form.value = null;
  cargar();
}

onMounted(cargar);
</script>
