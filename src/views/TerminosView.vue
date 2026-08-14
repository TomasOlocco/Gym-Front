<template>
  <div class="terminos-view container mt-4 pb-5">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <!-- Header -->
        <div class="text-center mb-4">
          <div class="icon-circle mx-auto mb-3">
            <i class="bi bi-file-earmark-text-fill"></i>
          </div>
          <h1 class="fw-bold mb-1">Términos y Condiciones</h1>
          <p class="text-muted">Políticas de uso del sistema de gestión</p>
        </div>

        <!-- Responsable / Desarrollador -->
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h5 class="fw-bold mb-2"><i class="bi bi-person-badge text-tenant me-2"></i>Responsable del sistema</h5>
            <p class="text-muted mb-0">
              Desarrollado y mantenido por <strong>Tomás Olocco</strong>.<br>
              <i class="bi bi-envelope me-1"></i><a href="mailto:tomasolocco04@gmail.com">tomasolocco04@gmail.com</a><br>
              <i class="bi bi-telephone me-1"></i><a href="tel:+543576766464">3576-5766464</a>
            </p>
          </div>
        </div>

        <!-- Secciones -->
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h5 class="fw-bold mb-3"><i class="bi bi-1-circle-fill text-tenant me-2"></i>Uso del Sistema</h5>
            <p class="text-muted mb-0">
              Este sistema de gestión comercial es provisto como herramienta de administración interna para el negocio.
              Su uso está reservado exclusivamente al personal autorizado, identificado mediante PIN de acceso.
              El administrador es responsable de la correcta configuración de PINs y permisos.
            </p>
          </div>
        </div>

        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h5 class="fw-bold mb-3"><i class="bi bi-2-circle-fill text-tenant me-2"></i>Datos y Privacidad</h5>
            <p class="text-muted mb-0">
              Toda la información ingresada al sistema (productos, clientes, ventas, movimientos de stock) 
              es almacenada en una base de datos exclusiva para este negocio. Los datos no son compartidos 
              con terceros y están protegidos por la infraestructura del servidor.
              El administrador del sistema es responsable de la información ingresada y de mantener respaldos adecuados.
            </p>
          </div>
        </div>

        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h5 class="fw-bold mb-3"><i class="bi bi-3-circle-fill text-tenant me-2"></i>Responsabilidades</h5>
            <ul class="text-muted mb-0">
              <li class="mb-2">El administrador debe resguardar los PINs de acceso y el código de recuperación.</li>
              <li class="mb-2">Los movimientos de stock, ventas y caja son responsabilidad del operador que los ejecuta.</li>
              <li class="mb-2">Los registros de actividad quedan registrados con usuario y hora para trazabilidad.</li>
              <li>La facturación electrónica (ARCA/AFIP) es responsabilidad fiscal del titular del CUIT configurado.</li>
            </ul>
          </div>
        </div>

        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body">
            <h5 class="fw-bold mb-3"><i class="bi bi-4-circle-fill text-tenant me-2"></i>Disponibilidad</h5>
            <p class="text-muted mb-0">
              El sistema se ofrece "tal cual" sin garantías de disponibilidad ininterrumpida. 
              Se realizarán actualizaciones periódicas para mejorar funcionalidades y seguridad.
              En caso de interrupciones, se notificará al administrador oportunamente.
            </p>
          </div>
        </div>

        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <h5 class="fw-bold mb-3"><i class="bi bi-5-circle-fill text-tenant me-2"></i>Propiedad Intelectual</h5>
            <p class="text-muted mb-0">
              El software, diseño, código fuente y marca del sistema son propiedad del desarrollador.
              La licencia de uso otorgada es personal e intransferible para el negocio contratante.
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="text-center">
          <p class="text-muted small mb-3">
            <i class="bi bi-calendar3 me-1"></i>Última actualización: Abril 2026
          </p>
          <router-link to="/" class="btn btn-outline-secondary">
            <i class="bi bi-arrow-left me-2"></i>Volver al inicio
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default { name: 'TerminosView' };
</script>

<style scoped>
.terminos-view {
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
</style>
