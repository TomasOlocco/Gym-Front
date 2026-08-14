<template>
  <div>
    <button @click="generar" class="btn" :class="btnClass" :disabled="generando" :title="titulo">
      <span v-if="generando" class="spinner-border spinner-border-sm me-1"></span>
      <i v-else class="bi" :class="iconClass" style="margin-right: 4px;"></i>
      <slot>{{ textoBoton }}</slot>
    </button>

    <!-- Modal PDF preview -->
    <teleport to="body">
      <div v-if="mostrarPreview" class="modal-overlay" @click.self="cerrar">
        <div class="modal-box shadow-lg" style="max-width: 800px; max-height: 90vh;">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0"><i class="bi bi-printer me-2"></i>{{ titulo }}</h5>
            <div class="d-flex gap-2">
              <a :href="pdfUrl" download class="btn btn-sm btn-outline-success"><i class="bi bi-download me-1"></i>Descargar</a>
              <button @click="cerrar" class="btn-close"></button>
            </div>
          </div>
          <iframe v-if="pdfUrl" :src="pdfUrl" style="width: 100%; height: 70vh; border: 1px solid #ddd; border-radius: 8px;"></iframe>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { generarEtiquetas, generarEtiquetasCategoria } from '@/services/etiquetaService';

export default {
  name: 'ImprimirEtiqueta',
  props: {
    tipo: { type: String, required: true }, // 'tag_prenda' | 'precio' | 'ficha_trabajo'
    ids: { type: Array, default: () => [] },
    datos: { type: Object, default: null },
    categoriaId: { type: [Number, String], default: null }, // when set, fetches ALL products in category
    size: { type: String, default: 'sm' },
    variant: { type: String, default: 'outline-secondary' },
  },
  setup(props) {
    const generando = ref(false);
    const mostrarPreview = ref(false);
    const pdfUrl = ref(null);

    const titulo = computed(() => {
      if (props.tipo === 'tag_prenda') return 'Tag de prenda';
      if (props.tipo === 'precio') return 'Etiqueta de precio';
      if (props.tipo === 'ficha_trabajo') return 'Ficha de trabajo';
      return 'Etiqueta';
    });

    const textoBoton = computed(() => {
      if (props.tipo === 'tag_prenda') return 'Tag';
      if (props.tipo === 'precio') return 'Etiqueta';
      if (props.tipo === 'ficha_trabajo') return 'Ficha';
      return 'Imprimir';
    });

    const iconClass = computed(() => {
      if (props.tipo === 'tag_prenda') return 'bi-tag';
      if (props.tipo === 'precio') return 'bi-upc-scan';
      if (props.tipo === 'ficha_trabajo') return 'bi-file-earmark-text';
      return 'bi-printer';
    });

    const btnClass = computed(() => `btn-${props.size} btn-${props.variant}`);

    const isMobile = () => /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 640;

    const generar = async () => {
      generando.value = true;
      try {
        const { data } = props.categoriaId
          ? await generarEtiquetasCategoria(props.tipo, props.categoriaId)
          : await generarEtiquetas(props.tipo, props.ids, props.datos);
        if (pdfUrl.value) URL.revokeObjectURL(pdfUrl.value);
        pdfUrl.value = URL.createObjectURL(data);
        if (isMobile()) {
          // On mobile: trigger direct download instead of iframe preview
          const a = document.createElement('a');
          a.href = pdfUrl.value;
          a.download = `etiquetas_${props.tipo}.pdf`;
          a.click();
        } else {
          mostrarPreview.value = true;
        }
      } catch (e) {
        console.error('Error generando etiquetas:', e);
        alert('Error al generar etiquetas');
      } finally {
        generando.value = false;
      }
    };

    const cerrar = () => {
      mostrarPreview.value = false;
      if (pdfUrl.value) { URL.revokeObjectURL(pdfUrl.value); pdfUrl.value = null; }
    };

    return { generando, mostrarPreview, pdfUrl, titulo, textoBoton, iconClass, btnClass, generar, cerrar };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-box {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  width: 95%;
}
</style>
