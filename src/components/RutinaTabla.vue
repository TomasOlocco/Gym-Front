<template>
  <div class="row g-3">
    <div v-for="[dia, items] in porDia" :key="dia" class="col-lg-6">
      <div class="border rounded-3 overflow-hidden h-100">
        <div class="px-3 py-2 fw-semibold bg-soft-primary">Día {{ dia }}</div>
        <table class="table table-sm mb-0">
          <thead>
            <tr><th>Ejercicio</th><th class="text-center">Series</th><th class="text-center">Reps</th><th class="text-center">Peso</th><th class="text-center">Desc.</th></tr>
          </thead>
          <tbody>
            <tr v-for="e in items" :key="e.id">
              <td>
                <div class="fw-semibold">{{ e.ejercicio.nombre }}</div>
                <small class="text-secondary">{{ e.ejercicio.grupoMuscular }}{{ e.notas ? ` · ${e.notas}` : '' }}</small>
              </td>
              <td class="text-center">{{ e.series }}</td>
              <td class="text-center">{{ e.repeticiones }}</td>
              <td class="text-center">{{ e.peso || '—' }}</td>
              <td class="text-center">{{ e.descansoSeg ? `${e.descansoSeg}″` : '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ ejercicios: { type: Array, required: true } });

const porDia = computed(() => {
  const mapa = new Map();
  for (const e of props.ejercicios) {
    if (!mapa.has(e.dia)) mapa.set(e.dia, []);
    mapa.get(e.dia).push(e);
  }
  return [...mapa.entries()].sort((a, b) => a[0] - b[0]);
});
</script>
