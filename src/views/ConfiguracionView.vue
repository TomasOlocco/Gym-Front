<template>
  <div class="container mt-4 pb-5">
    <div class="d-flex align-items-center gap-3 mb-4">
      <button @click="$router.push('/')" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-left"></i>
      </button>
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-gear-fill me-2"></i>Configuración
        </h1>
        <small class="text-muted">Facturación electrónica ARCA y Mercado Pago</small>
      </div>
    </div>

    <!-- Tabs -->
    <ul class="nav nav-tabs mb-4">
      <li class="nav-item">
        <button class="nav-link" :class="tab === 'arca' ? 'active fw-semibold' : ''" @click="tab = 'arca'">
          <i class="bi bi-file-earmark-check me-1"></i>ARCA / Facturación
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="tab === 'mp' ? 'active fw-semibold' : ''" @click="tab = 'mp'">
          <i class="bi bi-credit-card me-1"></i>Mercado Pago
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="tab === 'env' ? 'active fw-semibold' : ''" @click="tab = 'env'">
          <i class="bi bi-sliders me-1"></i>Variables de entorno
        </button>
      </li>
    </ul>

    <!-- ══════════════════════════════════════════════════════════
         TAB ARCA
    ══════════════════════════════════════════════════════════ -->
    <div v-if="tab === 'arca'">

      <!-- Estado actual -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-info-circle me-2 text-tenant"></i>Estado actual</h5>
        </div>
        <div class="card-body">
          <div v-if="arcaConfig" class="row g-3">
            <div class="col-6 col-md-3">
              <div class="p-3 rounded border text-center">
                <div class="small text-muted mb-1">CUIT</div>
                <strong>{{ arcaConfig.cuit || '—' }}</strong>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded border text-center">
                <div class="small text-muted mb-1">Punto de venta</div>
                <strong>{{ arcaConfig.puntoVenta || '—' }}</strong>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded border text-center">
                <div class="small text-muted mb-1">Razón social</div>
                <strong class="small">{{ arcaConfig.razonSocial || '—' }}</strong>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 rounded border text-center">
                <div class="small text-muted mb-1">Entorno</div>
                <span class="badge" :class="arcaConfig.production ? 'bg-success' : 'bg-warning text-dark'">
                  {{ arcaConfig.production ? 'PRODUCCIÓN' : 'TESTING' }}
                </span>
              </div>
            </div>
          </div>
          <div v-else class="text-muted">
            <i class="bi bi-exclamation-triangle me-1 text-warning"></i>
            No se encontró configuración ARCA. Seguí los pasos de abajo.
          </div>
        </div>
      </div>

      <!-- Pasos -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-list-ol me-2 text-tenant"></i>Guía de configuración</h5>
        </div>
        <div class="card-body">

          <!-- Paso 1 -->
          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">1</div>
            <div>
              <h6 class="fw-bold mb-1">Generá tu clave privada y CSR</h6>
              <p class="text-muted small mb-2">Ejecutá estos comandos en la carpeta del backend (<code>Lubricentro-back/</code>):</p>
              <pre class="bg-dark text-light rounded p-3 mb-1" style="font-size:0.82rem">openssl genrsa -out clave_privada.key 2048
openssl req -new -key clave_privada.key -out solicitud.csr \
  -subj "/C=AR/O=TU_RAZON_SOCIAL/CN=lubricentro"</pre>
              <small class="text-muted">Reemplazá <code>TU_RAZON_SOCIAL</code> por tu razón social registrada en ARCA.</small>
            </div>
          </div>

          <!-- Paso 2 -->
          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">2</div>
            <div>
              <h6 class="fw-bold mb-1">Subí el CSR al portal ARCA y descargá el certificado</h6>
              <ol class="text-muted small ps-3 mb-2">
                <li>Ingresá a <a href="https://auth.afip.gob.ar/contribuyente_/login.xhtml" target="_blank" rel="noopener">ARCA / AFIP (afip.gob.ar)</a> con tu CUIT y clave fiscal.</li>
                <li>Ir a <strong>Administrador de Relaciones de Clave Fiscal → Adhesión de Servicio</strong>.</li>
                <li>Agregar el servicio <strong>"wsfe"</strong> (Facturación Electrónica).</li>
                <li>En la sección de certificados digitales, subí el archivo <code>solicitud.csr</code>.</li>
                <li>Descargá el certificado generado (generalmente <code>.crt</code> o <code>.pem</code>) y guardalo como <code>certificado.crt</code> en el backend.</li>
              </ol>
            </div>
          </div>

          <!-- Paso 3 -->
          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">3</div>
            <div>
              <h6 class="fw-bold mb-1">Configurá el archivo <code>tenant.config.js</code></h6>
              <p class="text-muted small mb-2">En la raíz del backend, editá la sección <code>arca</code>:</p>
              <pre class="bg-dark text-light rounded p-3" style="font-size:0.82rem">arca: {
  cuit:        '20XXXXXXXXX',       // tu CUIT sin guiones
  puntoVenta:  1,                   // número de punto de venta en ARCA
  razonSocial: 'LUBRICENTRO S.A.',  // razón social registrada
  condicionIVA:'RI',                // RI = Responsable Inscripto, MO = Monotributo, etc.
  certPath:    './certificado.crt', // ruta al certificado descargado
  keyPath:     './clave_privada.key',
  production:  false,               // false = homologación/testing, true = producción real
}</pre>
            </div>
          </div>

          <!-- Paso 4 -->
          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">4</div>
            <div>
              <h6 class="fw-bold mb-1">Probá en homologación antes de activar producción</h6>
              <p class="text-muted small mb-2">Mientras <code>production: false</code>, todas las facturas se emiten contra el servidor de <strong>testing de ARCA</strong> (no tienen validez fiscal). Cuando estés seguro del funcionamiento, cambiá a <code>production: true</code> y reiniciá el backend.</p>
              <div class="alert alert-warning py-2 mb-0">
                <i class="bi bi-exclamation-triangle-fill me-1"></i>
                <strong>Importante:</strong> El certificado de homologación y el de producción son distintos. Necesitás generar uno nuevo cuando activés producción.
              </div>
            </div>
          </div>

          <!-- Paso 5 -->
          <div class="d-flex gap-3">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">5</div>
            <div>
              <h6 class="fw-bold mb-1">Flujo de una factura</h6>
              <p class="text-muted small mb-0">Al confirmar una venta en el sistema, si ARCA está configurado se generará automáticamente la factura electrónica (WSFE) y se le asignará un CAE. Podés imprimirla o descargarla en PDF desde el detalle de la factura.</p>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════
         TAB MERCADO PAGO
    ══════════════════════════════════════════════════════════ -->
    <div v-if="tab === 'mp'">

      <!-- Estado -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold"><i class="bi bi-info-circle me-2 text-tenant"></i>Estado del webhook</h5>
          <a href="https://www.mercadopago.com.ar/developers/panel/app" target="_blank" rel="noopener" class="btn btn-sm btn-outline-primary">
            <i class="bi bi-box-arrow-up-right me-1"></i>Panel MP
          </a>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <div class="p-3 rounded border">
                <div class="small text-muted mb-1">URL del webhook (backend)</div>
                <code class="text-break">POST /MercadoPago/webhook</code>
                <div class="text-muted small mt-1">El backend verifica la firma HMAC-SHA256 de cada notificación automáticamente.</div>
              </div>
            </div>
            <div class="col-12 col-md-6">
              <div class="p-3 rounded border">
                <div class="small text-muted mb-1">Variables requeridas en <code>.env</code></div>
                <code class="d-block">MP_ACCESS_TOKEN=...</code>
                <code class="d-block">MP_WEBHOOK_SECRET=...</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pasos -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-list-ol me-2 text-tenant"></i>Guía de configuración</h5>
        </div>
        <div class="card-body">

          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">1</div>
            <div>
              <h6 class="fw-bold mb-1">Obtené tu Access Token de Mercado Pago</h6>
              <ol class="text-muted small ps-3 mb-0">
                <li>Ingresá a <a href="https://www.mercadopago.com.ar/developers/panel/app" target="_blank" rel="noopener">Panel de Desarrolladores MP</a>.</li>
                <li>Creá una nueva aplicación (o usá una existente).</li>
                <li>Copiá el <strong>Access Token de producción</strong> (empieza con <code>APP_USR-...</code>).</li>
                <li>Pegalo en el archivo <code>.env</code> del backend: <code>MP_ACCESS_TOKEN=APP_USR-...</code></li>
              </ol>
            </div>
          </div>

          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">2</div>
            <div>
              <h6 class="fw-bold mb-1">Exponer el backend con ngrok (desarrollo local)</h6>
              <p class="text-muted small mb-2">Mercado Pago necesita una URL pública para enviar notificaciones. En desarrollo, usá ngrok:</p>
              <pre class="bg-dark text-light rounded p-3 mb-2" style="font-size:0.82rem">npx ngrok http 3000
# Copiá la URL HTTPS que aparece, ej: https://abc123.ngrok-free.app</pre>
              <div class="alert alert-info py-2 mb-0 small">
                <i class="bi bi-lightbulb me-1"></i>En producción, usá directamente la URL pública de tu servidor (ej: <code>https://tudominio.com</code>).
              </div>
            </div>
          </div>

          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">3</div>
            <div>
              <h6 class="fw-bold mb-1">Registrá el webhook en el panel de MP</h6>
              <ol class="text-muted small ps-3 mb-2">
                <li>En el panel de tu app en MP, ir a <strong>Webhooks → Configurar notificaciones</strong>.</li>
                <li>En "URL de producción", ingresá:<br>
                  <code>https://TU-URL/MercadoPago/webhook</code>
                </li>
                <li>Seleccioná el evento <strong>"payment"</strong> (pagos).</li>
                <li>Guardá. MP te dará un <strong>Webhook Secret</strong> (cadena aleatoria).</li>
                <li>Copiá ese secret al <code>.env</code>: <code>MP_WEBHOOK_SECRET=...</code></li>
              </ol>
            </div>
          </div>

          <div class="d-flex gap-3 mb-4">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">4</div>
            <div>
              <h6 class="fw-bold mb-1">Reiniciá el backend y probá</h6>
              <p class="text-muted small mb-2">Desde el panel de MP podés enviar un pago de prueba y verificar en los logs del servidor que se recibió y validó correctamente.</p>
              <pre class="bg-dark text-light rounded p-2" style="font-size:0.82rem"># En la carpeta Lubricentro-back/
node index.js
# Verás en consola: "✅ Webhook MP recibido: payment X"</pre>
            </div>
          </div>

          <div class="d-flex gap-3">
            <div class="bg-tenant text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:700">5</div>
            <div>
              <h6 class="fw-bold mb-1">¿Cómo funciona el pago con MP en el sistema?</h6>
              <p class="text-muted small mb-0">Al seleccionar "Mercado Pago" como método de pago en una venta, el sistema genera un link de pago (preference). El cliente lo abre y paga. Cuando MP confirma el pago, envía una notificación al webhook, que marca automáticamente la venta como cobrada.</p>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════
         TAB VARIABLES DE ENTORNO
    ══════════════════════════════════════════════════════════ -->
    <div v-if="tab === 'env'">
      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-file-code me-2 text-tenant"></i>Referencia del archivo <code>.env</code></h5>
        </div>
        <div class="card-body">
          <p class="text-muted small mb-3">Creá el archivo <code>.env</code> en la carpeta <code>Lubricentro-back/</code> con las siguientes variables:</p>
          <pre class="bg-dark text-light rounded p-3" style="font-size:0.82rem;white-space:pre-wrap"># ─── Base de datos ───────────────────────────────────
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/lubricentro"

# ─── Servidor ────────────────────────────────────────
PORT=3000
JWT_SECRET=una_clave_secreta_larga_y_aleatoria

# ─── Mercado Pago ─────────────────────────────────────
MP_ACCESS_TOKEN=APP_USR-...          # Access Token de tu app MP
MP_WEBHOOK_SECRET=...                # Secret que te da MP al configurar el webhook

# ─── ARCA (Facturación electrónica) ──────────────────
# Se configura en tenant.config.js (no en .env)
# certPath y keyPath son rutas relativas al backend</pre>
          <div class="alert alert-warning mt-3 mb-0 small">
            <i class="bi bi-shield-lock me-1"></i>
            <strong>Nunca subas el archivo <code>.env</code> a Git.</strong> Asegurate de que esté en el <code>.gitignore</code>.
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { obtenerConfig } from '@/services/configService';

export default {
  name: 'ConfiguracionView',
  setup() {
    const tab       = ref('arca');
    const arcaConfig = ref(null);

    onMounted(async () => {
      try {
        const { data } = await obtenerConfig();
        arcaConfig.value = data?.arca || null;
      } catch { /* config puede no estar disponible */ }
    });

    return { tab, arcaConfig };
  }
};
</script>
