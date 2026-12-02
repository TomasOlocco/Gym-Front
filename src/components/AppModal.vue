<template>
  <Teleport to="body">
    <div class="app-modal-backdrop" @mousedown.self="emit('cerrar')">
      <div class="app-modal" role="dialog" aria-modal="true" :aria-label="titulo" :style="{ maxWidth: anchos[size] }">
        <div class="app-modal-header">
          <h2>{{ titulo }}</h2>
          <button type="button" class="btn-close" aria-label="Cerrar" @click="emit('cerrar')"></button>
        </div>
        <div class="app-modal-body">
          <slot />
        </div>
        <div v-if="$slots.footer" class="app-modal-footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue';

defineProps({
  titulo: { type: String, required: true },
  size: { type: String, default: 'md' },
});
const emit = defineEmits(['cerrar']);

const anchos = { sm: '420px', md: '600px', lg: '860px' };

const onKey = (e) => { if (e.key === 'Escape') emit('cerrar'); };
onMounted(() => {
  document.addEventListener('keydown', onKey);
  document.body.style.overflow = 'hidden';
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey);
  document.body.style.overflow = '';
});
</script>
