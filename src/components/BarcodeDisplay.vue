<template>
  <div class="barcode-display text-center">
    <svg ref="barcodeSvg"></svg>
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue';
import JsBarcode from 'jsbarcode';

export default {
  name: 'BarcodeDisplay',
  props: {
    value: { type: String, required: true },
    format: { type: String, default: 'CODE128' },
    width: { type: Number, default: 2 },
    height: { type: Number, default: 60 },
    displayValue: { type: Boolean, default: true },
    fontSize: { type: Number, default: 14 },
  },

  setup(props) {
    const barcodeSvg = ref(null);

    const renderBarcode = () => {
      if (!barcodeSvg.value || !props.value) return;
      try {
        JsBarcode(barcodeSvg.value, props.value, {
          format: props.format,
          width: props.width,
          height: props.height,
          displayValue: props.displayValue,
          fontSize: props.fontSize,
          margin: 10,
          lineColor: '#333',
        });
      } catch (e) {
        console.error('Error al generar código de barras:', e);
      }
    };

    onMounted(renderBarcode);
    watch(() => props.value, renderBarcode);

    return { barcodeSvg };
  },
};
</script>
