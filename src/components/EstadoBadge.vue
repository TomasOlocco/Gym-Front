<template>
  <span class="estado-badge" :class="`bg-soft-${info.clase}`">
    <i class="bi" :class="info.icono"></i>{{ info.label }}
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { ESTADOS_SOCIO, ESTADOS_EQUIPO } from '@/utils/format';

const props = defineProps({
  estado: { type: String, required: true },
  tipo: { type: String, default: 'socio' }, // socio | equipo
});

const info = computed(() => {
  const mapa = props.tipo === 'equipo' ? ESTADOS_EQUIPO : ESTADOS_SOCIO;
  return mapa[props.estado] || { label: props.estado, clase: 'secondary', icono: 'bi-circle' };
});
</script>
