<template>
  <div v-if="!max" class="empty-state py-4"><i class="bi bi-bar-chart"></i>{{ vacio }}</div>
  <div v-else>
    <div class="bar-max">Máximo: {{ formato(max) }}</div>
    <div class="bar-chart" :style="{ height: `${alto}px` }" role="img" :aria-label="ariaLabel">
      <div v-for="(d, i) in datos" :key="i" class="bar-col">
        <div class="bar" :style="{ height: `${max ? (d.valor / max) * 100 : 0}%` }"></div>
        <span class="bar-tip">{{ d.etiquetaLarga || d.etiqueta }}: <strong>{{ formato(d.valor) }}</strong></span>
      </div>
    </div>
    <div class="bar-labels" aria-hidden="true">
      <span v-for="(d, i) in datos" :key="i">{{ mostrarEtiqueta(i) ? d.etiqueta : '' }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

/** Barras verticales de una sola serie. datos: [{ etiqueta, etiquetaLarga?, valor }] */
const props = defineProps({
  datos: { type: Array, required: true },
  alto: { type: Number, default: 160 },
  formato: { type: Function, default: (v) => v },
  ariaLabel: { type: String, default: 'Gráfico de barras' },
  maxEtiquetas: { type: Number, default: 14 },
  vacio: { type: String, default: 'Sin datos en este período.' },
});

const max = computed(() => Math.max(0, ...props.datos.map((d) => d.valor)));
const paso = computed(() => Math.ceil(props.datos.length / props.maxEtiquetas));
const mostrarEtiqueta = (i) => i % paso.value === 0;
</script>
