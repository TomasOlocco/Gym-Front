<template>
  <div class="login-container d-flex align-items-center justify-content-center">
    <!-- Círculos decorativos en el fondo -->
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>
    <div class="bg-shape shape-3"></div>

    <div class="login-card">
      <div class="login-card-inner">
        <!-- ========== MODO: LOGIN ========== -->
        <div class="login-header text-center mb-4 pb-2">
          <div class="logo-container mx-auto mb-3 shadow">
            <i class="bi bi-lightning-charge-fill fs-1 text-white"></i>
          </div>
          <h3 class="fw-bold mb-1 title-text">{{ tenant.businessName || 'Mi Gym' }}</h3>
          <p class="text-muted small mb-0 fw-medium">Ingresá a tu cuenta para continuar</p>
        </div>

        <div v-if="error" class="alert alert-danger shadow-sm py-2 px-3 mb-4 small rounded-3 d-flex align-items-center slide-in">
          <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>{{ error }}
        </div>

        <form @submit.prevent="enviarLogin" class="text-start">
          <div class="form-floating mb-3">
            <input v-model="email" type="email" class="form-control rounded-4 bg-light border-0" id="loginEmail" required placeholder="name@example.com" autocomplete="username">
            <label for="loginEmail" class="text-muted"><i class="bi bi-envelope me-2"></i>Correo Electrónico</label>
          </div>

          <div class="form-floating mb-4">
            <input v-model="password" type="password" class="form-control rounded-4 bg-light border-0" id="loginPassword" required placeholder="••••••••" autocomplete="current-password">
            <label for="loginPassword" class="text-muted"><i class="bi bi-shield-lock me-2"></i>Contraseña</label>
          </div>

          <button type="submit" class="btn w-100 rounded-pill fw-bold shadow-sm py-3 mb-3 login-btn" :disabled="cargando" id="btnIniciarSesion">
            <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
            <span v-else>Iniciar Sesión <i class="bi bi-box-arrow-in-right ms-2 fs-5 align-middle"></i></span>
          </button>

          <!-- Botón de acceso rápido para desarrollo -->
          <button v-if="isDev" type="button" @click="enviarDevLogin" class="btn btn-warning w-100 rounded-pill fw-bold shadow-sm py-2 mb-2" :disabled="cargando" id="btnDevLogin">
            ⚡ Acceso Rápido (Desarrollo)
          </button>
        </form>

        <div class="text-center mt-3">
          <p class="text-muted" style="font-size: 0.78rem;">
            <i class="bi bi-shield-check me-1"></i>Acceso seguro · Gym Management System
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useTenant, loadTenantConfig } from '@/composables/useTenant';
import { login as setAuthToken } from '@/composables/useAuth';
import { login, devLogin, obtenerConfigAuth } from '@/services/authService';
import { registrarActividad } from '@/services/actividadService';

const router = useRouter();
const tenant = useTenant();

const email = ref('');
const password = ref('');
const error = ref('');
const cargando = ref(false);
const isDev = process.env.NODE_ENV === 'development';

onMounted(async () => {
  await loadTenantConfig();
  try {
    await obtenerConfigAuth();
  } catch { /* ignorar en login */ }
});

function limpiar() {
  error.value = '';
}

async function enviarLogin() {
  if (!email.value || !password.value) return;
  cargando.value = true;
  limpiar();
  try {
    const res = await login(email.value, password.value);
    if (res.ok) {
      setAuthToken(res.token, res.user, res.tenantId || null, res.rubro || 'gym');

      registrarActividad({
        accion: 'login',
        detalle: `Inicio de sesión de ${res.user.nombre} (${res.user.rol})`,
        usuario: res.user.nombre,
        rol: res.user.rol,
      }).catch(e => console.error('[Actividad] Error:', e));

      router.push('/');
    } else {
      error.value = res.error || 'Credenciales inválidas';
    }
  } catch (err) {
    error.value = err.response?.data?.error || 'Error de conexión al servidor';
  } finally {
    cargando.value = false;
  }
}

async function enviarDevLogin() {
  cargando.value = true;
  limpiar();
  try {
    const res = await devLogin();
    if (res.ok) {
      setAuthToken(res.token, res.user, res.tenantId || null, res.rubro || 'gym');
      router.push('/');
    } else {
      error.value = res.error || 'No se pudo hacer auto-login';
    }
  } catch (err) {
    error.value = err.response?.data?.error || 'Error en auto-login';
  } finally {
    cargando.value = false;
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Outfit', sans-serif;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  z-index: 0;
}

.shape-1 {
  width: 500px;
  height: 500px;
  background: rgba(255, 107, 0, 0.15);
  top: -150px;
  left: -100px;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: rgba(99, 60, 255, 0.2);
  bottom: -100px;
  right: -100px;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: rgba(255, 200, 0, 0.08);
  top: 40%;
  left: 60%;
}

.login-card {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-radius: 24px;
  padding: 3rem 2.5rem;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.4), 0 1px 3px rgba(255,255,255,0.05);
  max-width: 420px;
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.title-text {
  color: #ffffff;
  letter-spacing: -0.5px;
}

.text-muted {
  color: rgba(255, 255, 255, 0.55) !important;
}

.logo-container {
  width: 80px;
  height: 80px;
  border-radius: 22px;
  background: linear-gradient(135deg, #FF6B00 0%, #FF9E00 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-5deg);
  transition: transform 0.3s ease;
  box-shadow: 0 8px 25px rgba(255, 107, 0, 0.4);
}

.logo-container:hover {
  transform: rotate(0deg) scale(1.05);
}

.form-floating > .form-control {
  border-radius: 14px !important;
  background: rgba(255, 255, 255, 0.08) !important;
  color: #fff !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  transition: all 0.3s ease;
}

.form-floating > .form-control:focus {
  background: rgba(255, 255, 255, 0.12) !important;
  border-color: rgba(255, 107, 0, 0.6) !important;
  box-shadow: 0 0 0 4px rgba(255, 107, 0, 0.15) !important;
  color: #fff !important;
}

.form-floating > .form-control::placeholder {
  color: transparent;
}

.form-floating > label {
  color: rgba(255, 255, 255, 0.5) !important;
}

.form-floating:focus-within > label {
  color: rgba(255, 107, 0, 0.9) !important;
}

.login-btn {
  background: linear-gradient(135deg, #FF6B00 0%, #FF9E00 100%);
  border: none;
  color: #fff;
  font-size: 1rem;
  letter-spacing: 0.3px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 0, 0.35);
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(255, 107, 0, 0.5) !important;
  color: #fff;
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.7;
  color: #fff;
}

.slide-in {
  animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
