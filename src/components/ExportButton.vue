<template>
  <div class="dropdown d-inline-block">
    <button
      class="btn btn-sm btn-outline-secondary dropdown-toggle"
      type="button"
      data-bs-toggle="dropdown"
      :disabled="exportando"
    >
      <span v-if="exportando" class="spinner-border spinner-border-sm me-1"></span>
      <i v-else class="bi bi-download me-1"></i>
      Exportar
    </button>
    <ul class="dropdown-menu">
      <li>
        <a class="dropdown-item" href="#" @click.prevent="exportar('excel')">
          <i class="bi bi-file-earmark-excel me-2 text-success"></i>Excel (.xlsx)
        </a>
      </li>
      <li>
        <a class="dropdown-item" href="#" @click.prevent="exportar('pdf')">
          <i class="bi bi-file-earmark-pdf me-2 text-danger"></i>PDF
        </a>
      </li>
    </ul>
  </div>
</template>

<script>
import { ref } from 'vue';
import { exportarModulo } from '@/services/exportService';

export default {
  name: 'ExportButton',
  props: {
    modulo: { type: String, required: true },
    filtros: { type: Object, default: () => ({}) },
  },
  setup(props) {
    const exportando = ref(false);

    const exportar = async (formato) => {
      exportando.value = true;
      try {
        const resp = await exportarModulo(props.modulo, formato, props.filtros);
        const ext = formato === 'pdf' ? 'pdf' : 'xlsx';
        const mime = formato === 'pdf'
          ? 'application/pdf'
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

        const blob = new Blob([resp.data], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${props.modulo}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('Error al exportar:', err);
        alert('Error al exportar. Intentá de nuevo.');
      } finally {
        exportando.value = false;
      }
    };

    return { exportando, exportar };
  },
};
</script>
