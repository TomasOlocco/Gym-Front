import { reactive, readonly } from 'vue';
import { obtenerConfig } from '@/services/configService';

/**
 * Estado global reactivo del tenant — Versión GYM.
 * Se carga una vez al iniciar la app y se consume en cualquier componente
 * mediante useTenant().
 *
 * Uso:
 *   import { useTenant } from '@/composables/useTenant';
 *   const tenant = useTenant();
 *   // tenant.businessName, tenant.primaryColor, etc.
 */

// Valores por defecto para GYM (se usan mientras carga la config del servidor)
const state = reactive({
  loaded: false,
  rubro: 'gym',
  businessName: 'Mi Gym',
  businessShortName: 'Gym',
  businessSlogan: 'Tu mejor versión empieza acá',
  logoUrl: '/logo.png',
  faviconUrl: '/favicon.ico',
  // Colores por defecto: naranja energético + azul profundo
  primaryColor:    '#FF6B00',
  primaryDark:     '#CC5500',
  primaryLight:    '#FFF0E6',
  primaryContrast: '#FFFFFF',
  secondaryColor:  '#302B63',
  currency:       'ARS',
  currencySymbol: '$',
  locale:         'es-AR',
  features: {
    mercadoPago:  true,
    barcode:      true,
    suppliers:    false,
    installments: true,
    facturacion:  false,
  },
});

/**
 * Aplica los CSS custom properties al :root para que todos los
 * componentes consuman los colores del tema de forma centralizada.
 */
function applyThemeToDOM(config) {
  const root = document.documentElement;
  root.style.setProperty('--primary-color', config.primaryColor);
  root.style.setProperty('--primary-dark', config.primaryDark);
  root.style.setProperty('--primary-light', config.primaryLight);
  root.style.setProperty('--primary-contrast', config.primaryContrast);
  root.style.setProperty('--secondary-color', config.secondaryColor);

  // Actualizar meta theme-color para mobile browsers
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', config.primaryColor);

  // Actualizar el title del documento
  document.title = config.businessName;

  // Actualizar favicon si viene del servidor
  if (config.faviconUrl) {
    const link = document.querySelector('link[rel="icon"]');
    if (link) link.setAttribute('href', config.faviconUrl);
  }
}

/**
 * Carga la configuración del tenant desde el backend.
 * Se llama una vez en App.vue al montar.
 */
export async function loadTenantConfig() {
  try {
    const { data } = await obtenerConfig();
    Object.assign(state, data);
    state.loaded = true;
    applyThemeToDOM(state);
  } catch (e) {
    console.warn('No se pudo cargar config del tenant, usando valores por defecto:', e.message);
    // Aunque falle, aplicamos el tema default
    state.loaded = true;
    applyThemeToDOM(state);
  }
}

/**
 * Hook para consumir la config del tenant en cualquier componente.
 * Retorna un objeto readonly reactivo.
 */
export function useTenant() {
  return readonly(state);
}

/**
 * Helper para formatear montos según la config del tenant.
 */
export function useFormatMonto() {
  return (valor) => {
    const num = Number(valor || 0);
    return num.toLocaleString(state.locale, { minimumFractionDigits: 0 });
  };
}
