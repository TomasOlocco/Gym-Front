<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Planes</h1>
        <p>Membresías que se ofrecen a los socios.</p>
      </div>
      <button v-if="puede()" class="btn btn-primary" @click="editar()"><i class="bi bi-plus-lg me-1"></i>Nuevo plan</button>
    </div>

    <div class="row g-3">
      <div v-for="p in planes" :key="p.id" class="col-md-6 col-xl-4">
        <div class="card h-100" :class="{ 'opacity-50': !p.activo }">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <h2 class="h6 fw-bold mb-0">{{ p.nombre }}</h2>
              <span v-if="!p.activo" class="estado-badge bg-soft-secondary">Inactivo</span>
            </div>
            <div class="fs-3 fw-bold mb-1">{{ money(p.precio) }}</div>
            <p class="small text-secondary mb-3">{{ p.descripcion || '—' }}</p>
            <div class="d-flex flex-wrap gap-3 small">
              <span><i class="bi bi-calendar3 me-1 text-secondary"></i>{{ p.duracionDias }} día(s)</span>
              <span><i class="bi bi-door-open me-1 text-secondary"></i>{{ p.accesosSemana ? `${p.accesosSemana} ingresos/semana` : 'Pase libre' }}</span>
              <span><i class="bi bi-people me-1 text-secondary"></i>{{ p.sociosVigentes }} vigentes</span>
            </div>
          </div>
          <div v-if="puede()" class="card-footer bg-transparent">
            <button class="btn btn-sm btn-light w-100" @click="editar(p)">Editar</button>
          </div>
        </div>
      </div>
    </div>

    <AppModal v-if="form" :titulo="form.id ? 'Editar plan' : 'Nuevo plan'" @cerrar="form = null">
      <form id="form-plan" class="row g-3" @submit.prevent="guardar">
        <div class="col-12"><label class="form-label">Nombre *</label><input v-model="form.nombre" class="form-control" required maxlength="80" /></div>
        <div class="col-md-4">
          <label class="form-label">Precio *</label>
          <div class="input-group"><span class="input-group-text">$</span><input v-model.number="form.precio" type="number" min="0" class="form-control" required /></div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Duración (días) *</label>
          <input v-model.number="form.duracionDias" type="number" min="1" class="form-control" required />
        </div>
        <div class="col-md-4">
          <label class="form-label">Ingresos por semana</label>
          <input v-model.number="form.accesosSemana" type="number" min="1" class="form-control" placeholder="Libre" />
        </div>
        <div class="col-12"><label class="form-label">Descripción</label><input v-model="form.descripcion" class="form-control" maxlength="300" /></div>
        <div v-if="form.id" class="col-12">
          <div class="form-check form-switch">
            <input id="planActivo" v-model="form.activo" class="form-check-input" type="checkbox" />
            <label class="form-check-label" for="planActivo">Plan activo (disponible para vender)</label>
          </div>
        </div>
        <p v-if="form.id" class="small text-secondary mb-0">Los cambios de precio aplican a las próximas ventas; las membresías ya vendidas conservan su precio.</p>
      </form>
      <template #footer>
        <button class="btn btn-light" @click="form = null">Cancelar</button>
        <button class="btn btn-primary" form="form-plan">Guardar</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError } from '@/composables/useUi';
import { money } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';

const planes = ref([]);
const form = ref(null);

async function cargar() {
  planes.value = (await api.get('/planes')).data;
}

function editar(p) {
  form.value = p
    ? { id: p.id, nombre: p.nombre, precio: p.precio, duracionDias: p.duracionDias, accesosSemana: p.accesosSemana ?? '', descripcion: p.descripcion || '', activo: p.activo }
    : { nombre: '', precio: null, duracionDias: 30, accesosSemana: '', descripcion: '' };
}

async function guardar() {
  const { id, ...datos } = form.value;
  try {
    if (id) await api.patch(`/planes/${id}`, datos);
    else await api.post('/planes', datos);
    toast('Plan guardado');
    form.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

onMounted(cargar);
</script>
