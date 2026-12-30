<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Configuración</h1>
        <p>Datos del gimnasio y reglas de acceso.</p>
      </div>
      <button class="btn btn-primary" form="form-config" :disabled="guardando"><i class="bi bi-check-lg me-1"></i>Guardar cambios</button>
    </div>

    <form id="form-config" class="row g-3" @submit.prevent="guardar">
      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header">Datos del gimnasio</div>
          <div class="card-body row g-3 align-content-start">
            <div class="col-12"><label class="form-label">Nombre *</label><input v-model="f.nombre" class="form-control" required maxlength="80" /></div>
            <div class="col-12"><label class="form-label">Slogan</label><input v-model="f.slogan" class="form-control" maxlength="120" /></div>
            <div class="col-12"><label class="form-label">Dirección</label><input v-model="f.direccion" class="form-control" maxlength="150" /></div>
            <div class="col-md-6"><label class="form-label">Teléfono</label><input v-model="f.telefono" class="form-control" maxlength="40" /></div>
            <div class="col-md-6"><label class="form-label">Email</label><input v-model="f.email" type="email" class="form-control" maxlength="120" /></div>
            <div class="col-12"><label class="form-label">Horario de atención</label><input v-model="f.horario" class="form-control" maxlength="150" /></div>
          </div>
        </div>
      </div>
      <div class="col-lg-6">
        <div class="card h-100">
          <div class="card-header">Reglas de acceso y vencimientos</div>
          <div class="card-body row g-3 align-content-start">
            <div class="col-md-6">
              <label class="form-label">Aviso de vencimiento (días antes)</label>
              <input v-model.number="f.diasAvisoVencimiento" type="number" min="0" max="60" class="form-control" />
              <small class="text-secondary">El socio pasa a “Por vencer” y aparece en el inicio.</small>
            </div>
            <div class="col-md-6">
              <label class="form-label">Días de gracia</label>
              <input v-model.number="f.diasGracia" type="number" min="0" max="60" class="form-control" />
              <small class="text-secondary">Días después del vencimiento en que todavía puede ingresar.</small>
            </div>
            <div class="col-12">
              <div class="form-check form-switch">
                <input id="apto" v-model="f.exigirAptoMedico" class="form-check-input" type="checkbox" />
                <label class="form-check-label" for="apto">Bloquear el ingreso si el apto médico está vencido o no fue cargado</label>
              </div>
              <small class="text-secondary">Si está desactivado, recepción sólo ve una advertencia.</small>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { gym, aplicarConfig } from '@/stores/gym';
import { toast, toastError } from '@/composables/useUi';

const f = reactive({ ...gym });
const guardando = ref(false);

onMounted(async () => {
  Object.assign(f, (await api.get('/config')).data);
});

async function guardar() {
  guardando.value = true;
  try {
    const { data } = await api.put('/config', f);
    aplicarConfig(data);
    toast('Configuración guardada');
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
