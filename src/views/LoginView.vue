<template>
  <div class="min-vh-100 d-flex">
    <div class="d-none d-lg-flex flex-column justify-content-between p-5 text-white login-hero">
      <div class="d-flex align-items-center gap-2 fw-bold fs-5">
        <span class="brand-logo-lg"><i class="bi bi-lightning-charge-fill"></i></span>{{ gym.nombre }}
      </div>
      <div>
        <h1 class="display-6 fw-bold mb-3">{{ gym.slogan || 'Gestión integral del gimnasio' }}</h1>
        <ul class="list-unstyled opacity-75 mb-0">
          <li class="mb-2"><i class="bi bi-door-open me-2"></i>Control de ingresos por DNI</li>
          <li class="mb-2"><i class="bi bi-card-checklist me-2"></i>Membresías, vencimientos y cobros</li>
          <li class="mb-2"><i class="bi bi-calendar-week me-2"></i>Clases con cupos y reservas</li>
          <li><i class="bi bi-clipboard2-pulse me-2"></i>Rutinas y mantenimiento de máquinas</li>
        </ul>
      </div>
      <small class="opacity-50">{{ gym.direccion }}</small>
    </div>

    <div class="flex-grow-1 d-flex align-items-center justify-content-center p-4 bg-white">
      <form class="w-100" style="max-width: 380px" @submit.prevent="ingresar">
        <div class="d-lg-none text-center mb-4">
          <span class="brand-logo-lg mx-auto mb-2"><i class="bi bi-lightning-charge-fill"></i></span>
          <div class="fw-bold fs-5">{{ gym.nombre }}</div>
        </div>
        <h2 class="h4 fw-bold mb-1">Ingresar</h2>
        <p class="text-secondary mb-4">Accedé con tu usuario del staff.</p>

        <div v-if="expirada" class="alert alert-warning py-2 small">Tu sesión expiró. Volvé a ingresar.</div>
        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>

        <label class="form-label">Email</label>
        <input v-model="email" type="email" class="form-control form-control-lg mb-3" required autocomplete="username" autofocus />
        <label class="form-label">Contraseña</label>
        <input v-model="password" type="password" class="form-control form-control-lg mb-4" required autocomplete="current-password" />
        <button class="btn btn-primary btn-lg w-100" :disabled="cargando">
          <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>Ingresar
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api, { errorMsg } from '@/api';
import { login } from '@/stores/auth';
import { gym } from '@/stores/gym';

const route = useRoute();
const router = useRouter();
const email = ref('');
const password = ref('');
const cargando = ref(false);
const error = ref('');
const expirada = route.query.expirada === '1';

async function ingresar() {
  cargando.value = true;
  error.value = '';
  try {
    const { data } = await api.post('/auth/login', { email: email.value, password: password.value });
    login(data.token, data.user);
    const destino = typeof route.query.r === 'string' && route.query.r.startsWith('/') ? route.query.r : '/';
    router.replace(destino);
  } catch (e) {
    error.value = errorMsg(e);
  } finally {
    cargando.value = false;
  }
}
</script>

<style scoped>
.login-hero {
  width: 44%;
  max-width: 620px;
  background:
    radial-gradient(circle at 20% 20%, rgba(232, 89, 12, 0.35), transparent 50%),
    linear-gradient(160deg, #1d1d27 0%, #0f0f14 100%);
}
.brand-logo-lg {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #e8590c;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 1.3rem;
}
</style>
