<template>
  <div class="landing-page">
    <!-- Hero Section -->
    <header class="hero text-center text-white d-flex align-items-center justify-content-center">
      <div class="container hero-content">
        <h1 class="display-1 fw-bolder mb-3 title-glow">Omnicode</h1>
        <p class="lead fw-normal mb-5 fs-4">El sistema definitivo para la gestión inteligente de tu negocio.</p>
        <router-link to="/login" class="btn btn-light btn-lg rounded-pill px-5 py-3 shadow-lg cta-btn">
          Ingresar al Sistema
        </router-link>
      </div>
      <div class="hero-overlay"></div>
    </header>

    <!-- Features Section -->
    <section class="features py-5">
      <div class="container py-5">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold" style="color: var(--primary-dark);">Características Principales</h2>
            <p class="text-muted fs-5">Llevá tu comercio al próximo nivel con nuestras herramientas innovadoras.</p>
          </div>
        </div>
        <div class="row g-5">
          <!-- Feature 1 -->
          <div class="col-md-4">
            <div class="feature-card h-100 p-5 rounded-4 shadow-sm text-center">
              <div class="icon-wrapper mb-4 mx-auto">
                <i class="bi bi-upc-scan"></i>
              </div>
              <h3 class="h4 fw-bold">Lector con Celular</h3>
              <p class="text-muted mt-3">Olvidate de hardware costoso. Usá la cámara de tu teléfono móvil como un rápido y preciso lector de códigos de barras para tu inventario y ventas.</p>
            </div>
          </div>
          <!-- Feature 2 -->
          <div class="col-md-4">
            <div class="feature-card h-100 p-5 rounded-4 shadow-sm text-center">
              <div class="icon-wrapper mb-4 mx-auto" style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); color: #1565c0; box-shadow: 0 10px 20px rgba(21, 101, 192, 0.15);">
                <i class="bi bi-robot"></i>
              </div>
              <h3 class="h4 fw-bold mb-2">
                OmniBot IA
                <span class="badge bg-warning text-dark align-middle ms-1" style="font-size: 0.65rem;">En desarrollo</span>
              </h3>
              <p class="text-muted mt-3">Tu asistente virtual de WhatsApp integrado. Mandale fotos o audios y él se encarga de cargar ventas, buscar stock y responder consultas automáticamente sin entrar al sistema.</p>
            </div>
          </div>
          <!-- Feature 3 -->
          <div class="col-md-4">
            <div class="feature-card h-100 p-5 rounded-4 shadow-sm text-center">
              <div class="icon-wrapper mb-4 mx-auto" style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); color: #2e7d32; box-shadow: 0 10px 20px rgba(46, 125, 50, 0.15);">
                <i class="bi bi-person-badge"></i>
              </div>
              <h3 class="h4 fw-bold">División por Empleados</h3>
              <p class="text-muted mt-3">Control total de accesos y permisos. Creá perfiles para cada empleado, rastreá su actividad, caja y tareas de forma independiente y segura.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tenant Selection Section -->
    <section class="tenant-selection py-5 bg-light">
      <div class="container py-5">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold" style="color: var(--secondary-color);">Elegí tu Plan y Rubro</h2>
            <p class="text-muted fs-5">Adaptamos Omnicode exactamente a lo que tu negocio necesita.</p>
          </div>
        </div>

        <div class="table-responsive rounded-4 shadow-sm bg-white p-2 p-md-4 table-wrapper">
          <table class="table table-borderless table-hover align-middle tenant-table mb-0">
            <thead class="text-center">
              <tr>
                <th class="py-4 text-start ps-4" style="width: 25%; color: #555;">Características</th>
                <th class="py-4 fs-5 plan-header">
                  <div class="badge bg-secondary mb-2 d-block mx-auto rounded-pill px-3 py-2 shadow-sm" style="width: max-content;">Básico</div>
                  Para empezar
                </th>
                <th class="py-4 fs-5 plan-header highlight-plan">
                  <div class="badge bg-primary mb-2 d-block mx-auto rounded-pill px-3 py-2 shadow-sm" style="width: max-content;">Pro</div>
                  Crecimiento
                </th>
                <th class="py-4 fs-5 plan-header" style="color: var(--primary-dark);">
                  <div class="badge mb-2 d-block mx-auto text-dark rounded-pill px-3 py-2 shadow-sm" style="background-color: gold; width: max-content;">Full</div>
                  Sin límites
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colspan="4" class="fw-bold bg-light ps-4 text-uppercase text-secondary" style="font-size: 0.85rem; letter-spacing: 1.5px; border-radius: 8px;">Rubros Soportados</td>
              </tr>
              <tr>
                <td class="ps-4 fw-medium"><i class="bi bi-tools text-muted me-3 fs-5 align-middle"></i>Lubricentro</td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4 fw-medium"><i class="bi bi-shop text-muted me-3 fs-5 align-middle"></i>Kiosco</td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4 fw-medium"><i class="bi bi-bag-heart text-muted me-3 fs-5 align-middle"></i>Ropa</td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td colspan="4" class="fw-bold bg-light ps-4 text-uppercase text-secondary mt-3" style="font-size: 0.85rem; letter-spacing: 1.5px; border-radius: 8px;">Funcionalidades (Módulos)</td>
              </tr>
              <tr>
                <td class="ps-4">Gestión de Inventario</td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4">Lector con Celular</td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4">Múltiples Empleados</td>
                <td class="text-center text-black-50"><i class="bi bi-dash fs-3"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4">Facturación ARCA / AFIP</td>
                <td class="text-center text-black-50"><i class="bi bi-dash fs-3"></i></td>
                <td class="text-center bg-highlight"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
                <td class="text-center"><i class="bi bi-check-circle-fill text-success fs-4"></i></td>
              </tr>
              <tr>
                <td class="ps-4">OmniBot IA (Audios/Fotos en WhatsApp)</td>
                <td class="text-center text-black-50"><i class="bi bi-dash fs-3"></i></td>
                <td class="text-center bg-highlight text-black-50"><i class="bi bi-dash fs-3"></i></td>
                <td class="text-center">
                  <i class="bi bi-check-circle-fill text-success fs-4"></i>
                  <div class="badge bg-warning text-dark d-block mx-auto mt-1" style="font-size: 0.6rem; width: max-content;">Próximamente</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer py-5 text-center text-white position-relative overflow-hidden">
      <div class="container position-relative" style="z-index: 2;">
        <h3 class="fw-bold mb-3 display-6">¿Listo para transformar tu negocio?</h3>
        <p class="mb-4 lead opacity-75">Unite a Omnicode y experimentá la gestión del futuro hoy mismo.</p>
        <router-link to="/login" class="btn btn-outline-light btn-lg rounded-pill px-5 shadow-sm btn-footer">Contactanos</router-link>
        <div class="mt-5 text-white-50 small">
          &copy; 2026 Omnicode. Todos los derechos reservados.
        </div>
      </div>
      <div class="footer-bg"></div>
    </footer>
  </div>
</template>

<script setup>
// Landing page Vue 3 Setup
</script>

<style scoped>
.landing-page {
  font-family: 'Inter', -apple-system, sans-serif;
  background-color: #fff;
  /* Adjusting for navbar if inside main-content, assuming no navbar on landing */
  margin: -1rem -1rem -2rem -1rem; 
  padding: 0;
}

/* Hero Section */
.hero {
  position: relative;
  height: 95vh;
  min-height: 650px;
  background: linear-gradient(135deg, #FF8F00 0%, #E65100 100%);
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 10%, transparent 10%),
              radial-gradient(circle, rgba(255,255,255,0.15) 10%, transparent 10%);
  background-size: 40px 40px;
  background-position: 0 0, 20px 20px;
  animation: heroBgMove 30s linear infinite;
  opacity: 0.3;
}

@keyframes heroBgMove {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.hero-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.5) 100%);
  z-index: 1;
}

.hero-content {
  position: relative;
  z-index: 2;
  animation: fadeInUp 1s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.title-glow {
  text-shadow: 0 0 30px rgba(255, 255, 255, 0.4);
  letter-spacing: -2px;
}

.cta-btn {
  color: #E65100;
  font-weight: 700;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 10px 20px rgba(0,0,0,0.15) !important;
}

.cta-btn:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 20px 40px rgba(0,0,0,0.25) !important;
  background-color: #ffffff;
}

/* Features */
.feature-card {
  background: #ffffff;
  border: 1px solid rgba(0,0,0,0.03);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.feature-card:hover {
  transform: translateY(-12px);
  box-shadow: 0 25px 50px rgba(0,0,0,0.08) !important;
  border-color: rgba(230, 81, 0, 0.1);
}

.icon-wrapper {
  width: 90px;
  height: 90px;
  background: linear-gradient(135deg, #FFF3E0 0%, #ffe0b2 100%);
  border-radius: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: #E65100;
  box-shadow: 0 12px 24px rgba(230, 81, 0, 0.15);
  transform: rotate(-5deg);
  transition: transform 0.3s ease;
}

.feature-card:hover .icon-wrapper {
  transform: rotate(0deg) scale(1.1);
}

/* Table */
.table-wrapper {
  border: 1px solid rgba(0,0,0,0.05);
}

.tenant-table th, .tenant-table td {
  border-bottom: 1px solid #f0f0f0;
  padding: 1.25rem 0;
}

.tenant-table tr:last-child td {
  border-bottom: none;
}

.plan-header {
  font-weight: 700;
  color: #333;
}

.highlight-plan {
  background-color: rgba(22, 100, 218, 0.03);
  border-radius: 12px 12px 0 0;
}

.bg-highlight {
  background-color: rgba(22, 100, 218, 0.03);
}

/* Footer */
.footer {
  background-color: #1a1a1a;
  border-top: 5px solid #FF8F00;
}

.footer-bg {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(circle at 50% 0%, rgba(255, 143, 0, 0.1) 0%, transparent 70%);
  z-index: 1;
}

.btn-footer {
  border-width: 2px;
  transition: all 0.3s;
}

.btn-footer:hover {
  background-color: white;
  color: #1a1a1a;
  transform: translateY(-2px);
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
