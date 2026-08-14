import { computed } from 'vue';
import { useTenant } from '@/composables/useTenant';
import rubroConfig from '@/config/rubroConfig';

/**
 * Composable que devuelve las etiquetas y módulos activos
 * para el rubro GYM (versión fija).
 *
 * Uso:
 *   const { label, moduloActivo } = useTenantConfig();
 *   label('clientes')       → "Socios"
 *   label('turnos')         → "Turnos"
 *   moduloActivo('cheques') → false
 */
export function useTenantConfig() {
  const tenant = useTenant();

  const config = computed(() => {
    // Rubro fijo: 'gym'. Si por algún motivo el tenant tiene otro rubro,
    // siempre usamos la config de gym ya que este es un deploy single-rubro.
    const rubro = tenant.rubro || 'gym';
    return rubroConfig[rubro] || rubroConfig.gym;
  });

  const label = (key) => {
    return config.value.labels[key] || key;
  };

  const moduloActivo = (modulo) => {
    return config.value.modulos[modulo] ?? false;
  };

  return {
    config,
    label,
    moduloActivo,
  };
}
