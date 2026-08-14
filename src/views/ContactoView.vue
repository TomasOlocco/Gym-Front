<template>
  <div class="contacto-view container mt-4 pb-5">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <!-- Header -->
        <div class="text-center mb-4">
          <div class="icon-circle mx-auto mb-3">
            <i class="bi bi-headset"></i>
          </div>
          <h1 class="fw-bold mb-1">Contacto y Soporte</h1>
          <p class="text-muted">Información de contacto del desarrollador y soporte técnico</p>
        </div>

        <!-- Tarjeta principal de contacto -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-3">
              <i class="bi bi-person-workspace text-tenant me-2"></i>Desarrollador del Sistema
            </h5>
            <div class="row g-3">
              <!-- Nombre -->
              <div class="col-12">
                <div class="contact-item">
                  <div class="contact-icon bg-tenant-light">
                    <i class="bi bi-person-fill text-tenant"></i>
                  </div>
                  <div>
                    <small class="text-muted d-block">Nombre</small>
                    <strong><!-- Tu nombre completo -->[Tu nombre aquí]</strong>
                  </div>
                </div>
              </div>

              <!-- Email -->
              <div class="col-12 col-md-6">
                <div class="contact-item">
                  <div class="contact-icon" style="background: #e8f5e9;">
                    <i class="bi bi-envelope-fill" style="color: #4caf50;"></i>
                  </div>
                  <div>
                    <small class="text-muted d-block">Email</small>
                    <strong><!-- Tu email -->[tu@email.com]</strong>
                  </div>
                </div>
              </div>

              <!-- Teléfono -->
              <div class="col-12 col-md-6">
                <div class="contact-item">
                  <div class="contact-icon" style="background: #e3f2fd;">
                    <i class="bi bi-telephone-fill" style="color: #2196f3;"></i>
                  </div>
                  <div>
                    <small class="text-muted d-block">Teléfono</small>
                    <strong><!-- Tu teléfono -->[+54 XXX XXXXXXX]</strong>
                  </div>
                </div>
              </div>

              <!-- WhatsApp -->
              <div class="col-12 col-md-6">
                <div class="contact-item">
                  <div class="contact-icon" style="background: #e8f5e9;">
                    <i class="bi bi-whatsapp" style="color: #25d366;"></i>
                  </div>
                  <div>
                    <small class="text-muted d-block">WhatsApp</small>
                    <strong><!-- Tu WhatsApp -->[+54 XXX XXXXXXX]</strong>
                  </div>
                </div>
              </div>

              <!-- Ubicación -->
              <div class="col-12 col-md-6">
                <div class="contact-item">
                  <div class="contact-icon" style="background: #fce4ec;">
                    <i class="bi bi-geo-alt-fill" style="color: #e91e63;"></i>
                  </div>
                  <div>
                    <small class="text-muted d-block">Ubicación</small>
                    <strong><!-- Tu ciudad -->[Ciudad, Provincia]</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Horarios de soporte -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h5 class="fw-bold mb-3">
              <i class="bi bi-clock text-tenant me-2"></i>Horarios de Soporte
            </h5>
            <div class="row g-2">
              <div class="col-12 col-md-6">
                <div class="d-flex justify-content-between p-2 bg-light rounded">
                  <span>Lunes a Viernes</span>
                  <strong class="text-success"><!-- Horario -->[9:00 - 18:00]</strong>
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="d-flex justify-content-between p-2 bg-light rounded">
                  <span>Sábados</span>
                  <strong class="text-warning"><!-- Horario -->[9:00 - 13:00]</strong>
                </div>
              </div>
              <div class="col-12">
                <small class="text-muted">
                  <i class="bi bi-info-circle me-1"></i>
                  Para urgencias fuera de horario, enviá un mensaje por WhatsApp y te respondemos a la brevedad.
                </small>
              </div>
            </div>
          </div>
        </div>

        <!-- Alcance del soporte -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h5 class="fw-bold mb-3">
              <i class="bi bi-tools text-tenant me-2"></i>¿Qué incluye el soporte?
            </h5>
            <div class="row g-2">
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Resolución de errores del sistema
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Actualizaciones de seguridad
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Configuración de nuevos módulos
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Capacitación de uso del sistema
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Consultas sobre funcionalidades
                </div>
              </div>
              <div class="col-12 col-md-6">
                <div class="support-item">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  Respaldo y recuperación de datos
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="text-center">
          <router-link to="/" class="btn btn-outline-secondary">
            <i class="bi bi-arrow-left me-2"></i>Volver al inicio
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'ContactoView' };
</script>

<style scoped>
.contacto-view {
  max-width: 900px;
  margin: 0 auto;
}
.icon-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
}
.icon-circle i {
  font-size: 1.6rem;
  color: var(--primary-color);
}
.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 8px;
  background: #fafafa;
  transition: background 0.15s;
}
.contact-item:hover {
  background: #f0f0f0;
}
.contact-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.contact-icon i {
  font-size: 1.1rem;
}
.bg-tenant-light {
  background: var(--primary-light);
}
.support-item {
  padding: 8px 12px;
  border-radius: 6px;
  background: #f8f9fa;
  font-size: 0.9rem;
}
</style>
