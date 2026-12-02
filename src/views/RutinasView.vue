<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Rutinas</h1>
        <p>Plantillas de entrenamiento para asignar a los socios.</p>
      </div>
      <RouterLink v-if="puede('instructor')" to="/rutinas/nueva" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Nueva rutina</RouterLink>
    </div>

    <div v-if="cargando" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    <div v-else-if="!rutinas.length" class="card empty-state"><i class="bi bi-clipboard2"></i>Todavía no hay rutinas creadas.</div>
    <div v-else class="row g-3">
      <div v-for="r in rutinas" :key="r.id" class="col-md-6 col-xl-4">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <RouterLink :to="`/rutinas/${r.id}`" class="h6 mb-0 text-reset fw-bold">{{ r.nombre }}</RouterLink>
              <span v-if="r.nivel" class="estado-badge bg-soft-info">{{ NIVELES[r.nivel] }}</span>
            </div>
            <p class="small text-secondary mb-3 text-truncate-2">{{ r.objetivo || r.descripcion || 'Sin objetivo definido' }}</p>
            <div class="d-flex gap-3 small">
              <span><i class="bi bi-calendar3 me-1 text-secondary"></i>{{ r.dias }} día(s)</span>
              <span><i class="bi bi-list-check me-1 text-secondary"></i>{{ r.cantidadEjercicios }} ejercicios</span>
              <span><i class="bi bi-people me-1 text-secondary"></i>{{ r.sociosAsignados }} socios</span>
            </div>
          </div>
          <div class="card-footer bg-transparent d-flex gap-2">
            <RouterLink :to="`/rutinas/${r.id}`" class="btn btn-sm btn-light flex-grow-1">{{ puede('instructor') ? 'Ver / editar' : 'Ver' }}</RouterLink>
            <button v-if="puede('instructor')" class="btn btn-sm btn-light" title="Duplicar" @click="duplicar(r)"><i class="bi bi-copy"></i></button>
            <button v-if="puede('instructor')" class="btn btn-sm btn-light" title="Archivar" @click="archivar(r)"><i class="bi bi-archive"></i></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError, confirmar } from '@/composables/useUi';
import { NIVELES } from '@/utils/format';

const router = useRouter();
const rutinas = ref([]);
const cargando = ref(true);

async function cargar() {
  try {
    rutinas.value = (await api.get('/rutinas')).data;
  } finally {
    cargando.value = false;
  }
}

async function duplicar(r) {
  try {
    const { data } = await api.post(`/rutinas/${r.id}/duplicar`);
    toast('Rutina duplicada');
    router.push(`/rutinas/${data.id}`);
  } catch (e) {
    toastError(errorMsg(e));
  }
}

async function archivar(r) {
  const extra = r.sociosAsignados ? ` Se finalizará para ${r.sociosAsignados} socio(s).` : '';
  if (!(await confirmar(`¿Archivar la rutina "${r.nombre}"?${extra}`, { textoOk: 'Archivar', peligro: true }))) return;
  await api.delete(`/rutinas/${r.id}`);
  toast('Rutina archivada');
  cargar();
}

onMounted(cargar);
</script>
