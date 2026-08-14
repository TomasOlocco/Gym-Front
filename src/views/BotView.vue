<template>
  <div class="container mt-4 mb-5" style="max-width: 800px;">
    <!-- Encabezado con estado "En desarrollo" -->
    <div class="text-center mb-4">
      <h2 class="fw-bold mb-1" style="color: var(--primary-dark);">
        <i class="bi bi-robot me-2 text-primary"></i>OmniBot IA
        <span class="badge bg-warning text-dark fs-6 ms-2 align-middle">En desarrollo</span>
      </h2>
      <p class="text-muted">Tu asistente virtual inteligente en WhatsApp</p>
    </div>

    <div class="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
      <div class="row g-0">
        <div class="col-md-5 bg-light p-4 d-flex flex-column justify-content-center align-items-center border-end">
          <div class="icon-wrapper mb-3" style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); color: #1565c0; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; box-shadow: 0 10px 20px rgba(21, 101, 192, 0.15);">
            <i class="bi bi-whatsapp"></i>
          </div>
          <h5 class="fw-bold text-center">Gestión desde WhatsApp</h5>
          <p class="text-muted text-center small mb-0">Cargá ventas, consultá stock y manejá tu negocio enviando mensajes de texto o audio, sin entrar al sistema.</p>
        </div>
        <div class="col-md-7 p-4 p-md-5">
          <h5 class="fw-bold mb-3">Vincular tu número</h5>
          <p class="text-muted small mb-4">
            Por seguridad, para que OmniBot sepa de qué sucursal o comercio le estás hablando, necesitas generar un Token único y enviárselo por WhatsApp.
          </p>
          
          <div v-if="!tokenGenerado" class="text-center">
            <button @click="generarToken" class="btn btn-primary btn-lg rounded-pill px-4 shadow-sm" :disabled="cargando">
              <span v-if="cargando" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-key-fill me-2"></i>Generar Token de Vinculación
            </button>
          </div>

          <div v-else class="text-center animation-fade-in">
            <div class="alert alert-success mb-4 p-4 rounded-4 shadow-sm">
              <p class="mb-2 fw-semibold">Tu Token de Vinculación es:</p>
              <h2 class="display-5 fw-bold text-success mb-0" style="letter-spacing: 2px;">{{ token }}</h2>
            </div>
            
            <p class="small text-muted mb-3">Hacé clic en el siguiente botón para abrir WhatsApp y enviarle el código automáticamente a OmniBot.</p>
            
            <a :href="enlaceWhatsapp" target="_blank" class="btn btn-success btn-lg w-100 rounded-pill shadow-sm mb-3">
              <i class="bi bi-whatsapp me-2"></i>Vincular en WhatsApp
            </a>
            
            <button @click="resetToken" class="btn btn-outline-secondary btn-sm rounded-pill px-3">
              Generar otro token
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Features -->
    <div class="row g-4 mt-2">
      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm rounded-4 p-3 text-center">
          <i class="bi bi-mic-fill fs-1 text-primary mb-2"></i>
          <h6 class="fw-bold">Entiende Audios</h6>
          <p class="small text-muted mb-0">Mandale un audio diciendo "Vendí 2 aceites 15W40" y OmniBot registrará la venta automáticamente.</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm rounded-4 p-3 text-center">
          <i class="bi bi-search fs-1 text-info mb-2"></i>
          <h6 class="fw-bold">Consultas Rápidas</h6>
          <p class="small text-muted mb-0">Preguntale "¿Cuánto stock nos queda de filtros de aire?" y te responderá al instante.</p>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm rounded-4 p-3 text-center">
          <i class="bi bi-shield-lock-fill fs-1 text-success mb-2"></i>
          <h6 class="fw-bold">100% Seguro</h6>
          <p class="small text-muted mb-0">Cada usuario vinculado opera únicamente sobre su propia base de datos sin mezclar información.</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { ref, computed } from 'vue';

export default {
  name: 'BotView',
  setup() {
    const cargando = ref(false);
    const tokenGenerado = ref(false);
    const token = ref('');
    
    // Número ficticio para el bot en desarrollo
    const botPhone = "5491123456789"; 

    const generarToken = () => {
      cargando.value = true;
      // Simulamos llamada a la API
      setTimeout(() => {
        const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
        token.value = `OB-${randomStr}`;
        tokenGenerado.value = true;
        cargando.value = false;
      }, 800);
    };

    const resetToken = () => {
      tokenGenerado.value = false;
      token.value = '';
    };

    const enlaceWhatsapp = computed(() => {
      const mensaje = `Hola OmniBot! Quiero vincular mi cuenta con el token: ${token.value}`;
      return `https://wa.me/${botPhone}?text=${encodeURIComponent(mensaje)}`;
    });

    return {
      cargando,
      tokenGenerado,
      token,
      generarToken,
      resetToken,
      enlaceWhatsapp
    };
  }
}
</script>

<style scoped>
.animation-fade-in {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
