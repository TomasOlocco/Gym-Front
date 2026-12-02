<template>
  <AppModal :titulo="socio ? 'Editar socio' : 'Nuevo socio'" size="lg" @cerrar="emit('cerrar')">
    <form id="form-socio" @submit.prevent="guardar">
      <h3 class="h6 text-secondary mb-3">Datos personales</h3>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Nombre *</label>
          <input v-model="f.nombre" class="form-control" required maxlength="80" autofocus />
        </div>
        <div class="col-md-4">
          <label class="form-label">Apellido *</label>
          <input v-model="f.apellido" class="form-control" required maxlength="80" />
        </div>
        <div class="col-md-4">
          <label class="form-label">DNI</label>
          <input v-model="f.dni" class="form-control" inputmode="numeric" maxlength="12" placeholder="Para el ingreso rápido" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Teléfono</label>
          <input v-model="f.telefono" class="form-control" type="tel" maxlength="40" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Email</label>
          <input v-model="f.email" class="form-control" type="email" maxlength="120" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Fecha de nacimiento</label>
          <input v-model="f.fechaNacimiento" class="form-control" type="date" :max="hoy" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Género</label>
          <select v-model="f.genero" class="form-select">
            <option value="">—</option>
            <option>Femenino</option>
            <option>Masculino</option>
            <option>Otro</option>
          </select>
        </div>
        <div class="col-md-8">
          <label class="form-label">Dirección</label>
          <input v-model="f.direccion" class="form-control" maxlength="200" />
        </div>
      </div>

      <h3 class="h6 text-secondary mt-4 mb-3">Salud y entrenamiento</h3>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Apto médico vence</label>
          <input v-model="f.aptoMedicoVence" class="form-control" type="date" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Objetivo</label>
          <input v-model="f.objetivo" class="form-control" maxlength="200" placeholder="Ej: bajar de peso, hipertrofia, rehabilitación…" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Contacto de emergencia</label>
          <input v-model="f.contactoEmergencia" class="form-control" maxlength="120" placeholder="Nombre y parentesco" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Teléfono de emergencia</label>
          <input v-model="f.telefonoEmergencia" class="form-control" type="tel" maxlength="40" />
        </div>
        <div class="col-12">
          <label class="form-label">Observaciones de salud</label>
          <textarea v-model="f.observaciones" class="form-control" rows="2" maxlength="2000" placeholder="Lesiones, patologías, medicación…"></textarea>
        </div>
      </div>
    </form>
    <template #footer>
      <button class="btn btn-light" @click="emit('cerrar')">Cancelar</button>
      <button class="btn btn-primary" form="form-socio" :disabled="guardando">
        {{ socio ? 'Guardar cambios' : 'Crear socio' }}
      </button>
    </template>
  </AppModal>
</template>

<script setup>
import { reactive, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { toast, toastError } from '@/composables/useUi';
import { hoyISO, soloFecha } from '@/utils/format';
import AppModal from './AppModal.vue';

const props = defineProps({ socio: { type: Object, default: null } });
const emit = defineEmits(['cerrar', 'guardado']);

const CAMPOS = ['nombre', 'apellido', 'dni', 'telefono', 'email', 'fechaNacimiento', 'genero', 'direccion',
  'aptoMedicoVence', 'objetivo', 'contactoEmergencia', 'telefonoEmergencia', 'observaciones'];

const hoy = hoyISO();
const f = reactive(Object.fromEntries(CAMPOS.map((c) => {
  const v = props.socio?.[c] ?? '';
  return [c, ['fechaNacimiento', 'aptoMedicoVence'].includes(c) ? soloFecha(v) : v];
})));
const guardando = ref(false);

async function guardar() {
  guardando.value = true;
  try {
    const { data } = props.socio
      ? await api.patch(`/socios/${props.socio.id}`, f)
      : await api.post('/socios', f);
    toast(props.socio ? 'Socio actualizado' : 'Socio creado');
    emit('guardado', data);
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
