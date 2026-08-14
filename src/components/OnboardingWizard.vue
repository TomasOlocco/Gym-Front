<template>
  <div class="onboarding-overlay">
    <div class="onboarding-card shadow-lg">
      <!-- Progress bar -->
      <div class="progress mb-4" style="height: 6px;">
        <div class="progress-bar bg-tenant" :style="{ width: `${(pasoActual / totalPasos) * 100}%` }"></div>
      </div>

      <p class="text-muted small mb-3">Paso {{ pasoActual }} de {{ totalPasos }}</p>

      <!-- Paso 1: Datos del negocio -->
      <div v-if="pasoActual === 1">
        <h4 class="mb-3"><i class="bi bi-shop me-2"></i>Datos del negocio</h4>
        <div class="mb-3">
          <label class="form-label">Nombre del negocio</label>
          <input v-model="datos.nombreNegocio" type="text" class="form-control" placeholder="Ej: Mi Lubricentro" />
        </div>
        <div class="mb-3">
          <label class="form-label">Rubro</label>
          <select v-model="datos.rubro" class="form-select">
            <option value="lubricentro">Lubricentro / Repuestos</option>
            <option value="kiosco">Kiosco / Almacén</option>
            <option value="ropa">Indumentaria</option>
          </select>
        </div>
      </div>

      <!-- Paso 2: Colores y branding -->
      <div v-if="pasoActual === 2">
        <h4 class="mb-3"><i class="bi bi-palette me-2"></i>Personalización visual</h4>
        <div class="mb-3">
          <label class="form-label">Color principal</label>
          <input v-model="datos.colorPrimario" type="color" class="form-control form-control-color" />
        </div>
        <div class="mb-3">
          <label class="form-label">Logo (URL)</label>
          <input v-model="datos.logoUrl" type="text" class="form-control" placeholder="https://ejemplo.com/logo.png" />
        </div>
      </div>

      <!-- Paso 3: Primer producto -->
      <div v-if="pasoActual === 3">
        <h4 class="mb-3"><i class="bi bi-box-seam me-2"></i>Creá tu primer producto</h4>
        <div class="mb-3">
          <label class="form-label">Nombre del producto</label>
          <input v-model="datos.primerProducto.nombre" type="text" class="form-control" placeholder="Ej: Aceite 10W40" />
        </div>
        <div class="row">
          <div class="col-6 mb-3">
            <label class="form-label">Precio venta</label>
            <input v-model.number="datos.primerProducto.precio" type="number" class="form-control" />
          </div>
          <div class="col-6 mb-3">
            <label class="form-label">Stock inicial</label>
            <input v-model.number="datos.primerProducto.stock" type="number" class="form-control" />
          </div>
        </div>
        <p class="text-muted small">Podés saltear este paso y cargarlo después.</p>
      </div>

      <!-- Paso 4: Empleados -->
      <div v-if="pasoActual === 4">
        <h4 class="mb-3"><i class="bi bi-people me-2"></i>¿Tenés empleados?</h4>
        <div class="mb-3">
          <label class="form-label">Nombre del primer empleado (opcional)</label>
          <input v-model="datos.primerEmpleado" type="text" class="form-control" placeholder="Ej: Juan Pérez" />
        </div>
        <p class="text-muted small">Si no tenés empleados, dejalo vacío. Podés agregar después.</p>
      </div>

      <!-- Paso 5: Resumen -->
      <div v-if="pasoActual === 5">
        <h4 class="mb-3"><i class="bi bi-check-circle me-2"></i>¡Todo listo!</h4>
        <div class="card bg-light p-3 mb-3">
          <p class="mb-1"><strong>Negocio:</strong> {{ datos.nombreNegocio || '—' }}</p>
          <p class="mb-1"><strong>Rubro:</strong> {{ datos.rubro }}</p>
          <p class="mb-0"><strong>Color:</strong>
            <span class="badge" :style="{ backgroundColor: datos.colorPrimario }">{{ datos.colorPrimario }}</span>
          </p>
        </div>
        <p class="text-muted">Podés modificar todo esto después desde Configuración.</p>
      </div>

      <!-- Botones -->
      <div class="d-flex justify-content-between mt-4">
        <button v-if="pasoActual > 1" class="btn btn-outline-secondary" @click="pasoAnterior">
          <i class="bi bi-arrow-left me-1"></i>Anterior
        </button>
        <div v-else></div>

        <button v-if="pasoActual < totalPasos" class="btn btn-tenant" @click="siguientePaso" :disabled="guardando">
          Siguiente<i class="bi bi-arrow-right ms-1"></i>
        </button>
        <button v-else class="btn btn-tenant" @click="finalizar" :disabled="guardando">
          <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
          Comenzar a usar
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { completarPasoOnboarding } from '@/services/onboardingService';

export default {
  name: 'OnboardingWizard',
  props: {
    tenantId: { type: Number, required: true },
    pasoInicial: { type: Number, default: 1 },
  },
  emits: ['completado'],
  setup(props, { emit }) {
    const totalPasos = 5;
    const pasoActual = ref(props.pasoInicial);
    const guardando = ref(false);

    const datos = ref({
      nombreNegocio: '',
      rubro: 'lubricentro',
      colorPrimario: '#FF8F00',
      logoUrl: '',
      primerProducto: { nombre: '', precio: 0, stock: 0 },
      primerEmpleado: '',
    });

    const siguientePaso = async () => {
      guardando.value = true;
      try {
        await completarPasoOnboarding({
          tenantId: props.tenantId,
          paso: pasoActual.value,
          metadata: { [`paso${pasoActual.value}`]: datos.value },
        });
        pasoActual.value++;
      } catch (err) {
        console.error('Error al avanzar paso:', err);
      } finally {
        guardando.value = false;
      }
    };

    const pasoAnterior = () => {
      if (pasoActual.value > 1) pasoActual.value--;
    };

    const finalizar = async () => {
      guardando.value = true;
      try {
        await completarPasoOnboarding({
          tenantId: props.tenantId,
          paso: totalPasos,
          metadata: { paso5: datos.value },
        });
        emit('completado');
      } catch (err) {
        console.error('Error al finalizar onboarding:', err);
      } finally {
        guardando.value = false;
      }
    };

    return { pasoActual, totalPasos, datos, guardando, siguientePaso, pasoAnterior, finalizar };
  },
};
</script>

<style scoped>
.onboarding-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.onboarding-card {
  background: #fff;
  border-radius: 16px;
  padding: 2rem;
  width: 90%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
}
</style>
