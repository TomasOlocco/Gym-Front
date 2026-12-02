<template>
  <AppModal :titulo="titulo" @cerrar="emit('cerrar')">
    <form id="form-membresia" @submit.prevent="guardar">
      <div v-if="!socio" class="mb-3">
        <label class="form-label">Socio *</label>
        <SocioPicker autofocus @elegir="(s) => (socioElegido = s)" />
        <small v-if="socioElegido" class="text-secondary">
          Seleccionado: <strong>{{ socioElegido.apellido }}, {{ socioElegido.nombre }}</strong>
        </small>
      </div>

      <label class="form-label">Plan *</label>
      <div class="row g-2 mb-3">
        <div v-for="p in planes" :key="p.id" class="col-sm-6">
          <label class="card p-2 px-3 h-100 cursor-pointer" :class="{ 'border-primary bg-soft-primary': f.planId === p.id }">
            <input v-model="f.planId" type="radio" class="d-none" :value="p.id" @change="f.precio = p.precio" />
            <div class="d-flex justify-content-between gap-2">
              <span class="fw-semibold">{{ p.nombre }}</span>
              <span class="fw-bold text-nowrap">{{ money(p.precio) }}</span>
            </div>
            <small class="text-secondary">
              {{ p.duracionDias }} día(s) · {{ p.accesosSemana ? `${p.accesosSemana} ingresos/semana` : 'pase libre' }}
            </small>
          </label>
        </div>
        <div v-if="!planes.length" class="col-12 text-secondary small">No hay planes activos. Creá uno en Administración → Planes.</div>
      </div>

      <div class="row g-3">
        <div class="col-sm-6">
          <label class="form-label">Inicio</label>
          <input v-model="f.fechaInicio" type="date" class="form-control" />
          <small class="text-secondary">Vacío = continúa desde el vencimiento actual (o desde hoy).</small>
        </div>
        <div class="col-sm-6">
          <label class="form-label">Precio acordado</label>
          <div class="input-group">
            <span class="input-group-text">$</span>
            <input v-model.number="f.precio" type="number" min="0" step="1" class="form-control" required />
          </div>
          <small v-if="planActual && f.precio < planActual.precio" class="text-success">
            Descuento de {{ money(planActual.precio - f.precio) }}
          </small>
        </div>
      </div>

      <hr class="my-4" />

      <div class="form-check form-switch mb-3">
        <input id="cobrar" v-model="cobrar" class="form-check-input" type="checkbox" />
        <label class="form-check-label fw-semibold" for="cobrar">Registrar el cobro ahora</label>
      </div>
      <div v-if="cobrar" class="row g-3">
        <div class="col-sm-6">
          <label class="form-label">Monto cobrado</label>
          <div class="input-group">
            <span class="input-group-text">$</span>
            <input v-model.number="f.monto" type="number" min="0" :max="f.precio" step="1" class="form-control" :placeholder="String(f.precio || '')" />
          </div>
          <small class="text-secondary">Si cobrás menos, queda saldo pendiente.</small>
        </div>
        <div class="col-sm-6">
          <label class="form-label">Medio de pago</label>
          <select v-model="f.metodo" class="form-select">
            <option v-for="(label, k) in METODOS" :key="k" :value="k">{{ label }}</option>
          </select>
        </div>
      </div>
      <div class="mt-3">
        <label class="form-label">Notas</label>
        <input v-model="f.notas" class="form-control" maxlength="300" />
      </div>
    </form>
    <template #footer>
      <div class="me-auto fw-semibold align-self-center">
        Total: {{ money(f.precio) }}
        <span v-if="cobrar && montoFinal < f.precio" class="text-danger small ms-1">(saldo {{ money(f.precio - montoFinal) }})</span>
      </div>
      <button class="btn btn-light" @click="emit('cerrar')">Cancelar</button>
      <button class="btn btn-primary" form="form-membresia" :disabled="guardando || !f.planId || !socioId">
        <i class="bi bi-check-lg me-1"></i>Confirmar
      </button>
    </template>
  </AppModal>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { toast, toastError } from '@/composables/useUi';
import { money, METODOS } from '@/utils/format';
import AppModal from './AppModal.vue';
import SocioPicker from './SocioPicker.vue';

const props = defineProps({
  socio: { type: Object, default: null }, // si viene, no se muestra el buscador
  planNombre: { type: String, default: null }, // plan actual del socio, se preselecciona
});
const emit = defineEmits(['cerrar', 'guardado']);

const planes = ref([]);
const socioElegido = ref(null);
const cobrar = ref(true);
const guardando = ref(false);
const f = reactive({ planId: null, fechaInicio: '', precio: 0, monto: null, metodo: 'efectivo', notas: '' });

const socioId = computed(() => props.socio?.id || socioElegido.value?.id);
const planActual = computed(() => planes.value.find((p) => p.id === f.planId));
const montoFinal = computed(() => (f.monto === null || f.monto === '' ? f.precio : Number(f.monto)));
const titulo = computed(() => (props.socio ? `Renovar / cobrar membresía · ${props.socio.nombre} ${props.socio.apellido}` : 'Nueva membresía'));

onMounted(async () => {
  const { data } = await api.get('/planes');
  planes.value = data.filter((p) => p.activo);
  const actual = planes.value.find((p) => p.nombre === props.planNombre);
  if (actual) Object.assign(f, { planId: actual.id, precio: actual.precio });
});

async function guardar() {
  guardando.value = true;
  try {
    const { data } = await api.post('/membresias', {
      socioId: socioId.value,
      planId: f.planId,
      fechaInicio: f.fechaInicio || undefined,
      precio: f.precio,
      notas: f.notas,
      pago: cobrar.value ? { monto: montoFinal.value, metodo: f.metodo } : undefined,
    });
    toast(`Membresía registrada hasta el ${data.membresia.fechaFin.slice(8, 10)}/${data.membresia.fechaFin.slice(5, 7)}`);
    emit('guardado', data);
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
