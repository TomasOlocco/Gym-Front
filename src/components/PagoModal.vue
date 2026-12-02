<template>
  <AppModal :titulo="membresia ? 'Cobrar saldo pendiente' : 'Cobro suelto'" size="sm" @cerrar="emit('cerrar')">
    <form id="form-pago" @submit.prevent="guardar">
      <template v-if="membresia">
        <p class="text-secondary small mb-3">
          {{ membresia.plan?.nombre }} · saldo pendiente <strong>{{ money(saldo) }}</strong>
        </p>
      </template>
      <template v-else>
        <div class="mb-3">
          <label class="form-label">Socio (opcional)</label>
          <SocioPicker v-if="!socio" @elegir="(s) => (socioElegido = s)" />
          <div v-else class="form-control-plaintext fw-semibold">{{ socio.nombre }} {{ socio.apellido }}</div>
        </div>
        <div class="mb-3">
          <label class="form-label">Concepto *</label>
          <input v-model="f.concepto" class="form-control" required maxlength="150" placeholder="Ej: pase diario, bebida, toalla…" list="conceptos" />
          <datalist id="conceptos">
            <option>Pase diario</option>
            <option>Clase suelta</option>
            <option>Inscripción / matrícula</option>
            <option>Bebida</option>
            <option>Suplemento</option>
          </datalist>
        </div>
      </template>
      <div class="mb-3">
        <label class="form-label">Monto *</label>
        <div class="input-group">
          <span class="input-group-text">$</span>
          <input v-model.number="f.monto" type="number" min="1" :max="membresia ? saldo : undefined" step="1" class="form-control" required />
        </div>
      </div>
      <label class="form-label">Medio de pago</label>
      <select v-model="f.metodo" class="form-select">
        <option v-for="(label, k) in METODOS" :key="k" :value="k">{{ label }}</option>
      </select>
    </form>
    <template #footer>
      <button class="btn btn-light" @click="emit('cerrar')">Cancelar</button>
      <button class="btn btn-primary" form="form-pago" :disabled="guardando">Registrar cobro</button>
    </template>
  </AppModal>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { toast, toastError } from '@/composables/useUi';
import { money, METODOS } from '@/utils/format';
import AppModal from './AppModal.vue';
import SocioPicker from './SocioPicker.vue';

const props = defineProps({
  membresia: { type: Object, default: null }, // { id, precio, pagado, plan }
  socio: { type: Object, default: null },
});
const emit = defineEmits(['cerrar', 'guardado']);

const saldo = computed(() => (props.membresia ? props.membresia.precio - props.membresia.pagado : 0));
const socioElegido = ref(null);
const guardando = ref(false);
const f = reactive({ concepto: '', monto: saldo.value || null, metodo: 'efectivo' });

async function guardar() {
  guardando.value = true;
  try {
    const { data } = await api.post('/pagos', {
      ...f,
      membresiaId: props.membresia?.id,
      socioId: props.socio?.id || socioElegido.value?.id,
    });
    toast('Cobro registrado');
    emit('guardado', data);
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
