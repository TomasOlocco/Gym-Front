<template>
  <div class="barcode-scanner-wrapper">
    <!-- Botón para iniciar el escaneo -->
    <button
      v-if="phase === 'idle'"
      @click="startScanning"
      class="btn btn-outline-primary"
      :class="btnClass"
    >
      <i class="bi bi-upc-scan me-2"></i>{{ btnText }}
    </button>

    <!-- Modal -->
    <teleport to="body">
      <div v-if="phase !== 'idle'" class="scanner-overlay" @click.self="close">
        <div class="scanner-modal shadow-lg">

          <!-- Header -->
          <div class="scanner-header d-flex justify-content-between align-items-center px-3 py-2">
            <h6 class="mb-0 fw-bold">
              <i class="bi bi-upc-scan me-2"></i>
              {{ phase === 'scanning' ? 'Escaneando...' : 'Código detectado' }}
            </h6>
            <button @click="close" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <!-- Cámara (visible solo mientras escanea) -->
          <div v-show="phase === 'scanning'" class="scanner-viewport-container">
            <video ref="videoRef" class="scanner-video" autoplay muted playsinline></video>
            <div class="scan-line"></div>
          </div>
          <div v-if="phase === 'scanning'" class="scanner-footer text-center py-2">
            <small class="text-muted">Apuntá la cámara al código de barras del producto</small>
          </div>

          <!-- Confirmación (visible tras detectar) -->
          <div v-if="phase === 'confirming'" class="confirmation-area p-3">
            <!-- Código detectado -->
            <div class="detected-code-box d-flex align-items-center gap-2 mb-3">
              <i class="bi bi-upc fs-3 text-primary"></i>
              <div>
                <div class="text-muted small">Código detectado</div>
                <div class="fw-bold fs-5 font-monospace">{{ detectedCode }}</div>
              </div>
            </div>

            <!-- Lookup: cargando -->
            <div v-if="lookupLoading" class="text-center py-3">
              <div class="spinner-border spinner-border-sm text-primary me-2"></div>
              <span class="text-muted">Buscando producto...</span>
            </div>

            <!-- Lookup: encontrado -->
            <div v-else-if="lookupResult" class="lookup-result found d-flex align-items-center gap-2 p-3 rounded mb-3">
              <i class="bi bi-check-circle-fill text-success fs-4"></i>
              <div class="flex-grow-1">
                <div class="fw-semibold">{{ lookupResult.nombre }}</div>
                <div class="text-muted small" v-if="lookupResult.stock !== undefined">
                  Stock: {{ lookupResult.stock }}
                  <span v-if="lookupResult.precio"> · ${{ lookupResult.precio }}</span>
                </div>
                <div class="text-muted small" v-if="lookupResult.count && lookupResult.count > 1">
                  ({{ lookupResult.count }} productos encontrados — se usará el primero)
                </div>
              </div>
            </div>

            <!-- Lookup: no encontrado -->
            <div v-else-if="lookupFn && !lookupLoading" class="lookup-result not-found d-flex align-items-center gap-2 p-3 rounded mb-3">
              <i class="bi bi-exclamation-triangle-fill text-warning fs-4"></i>
              <div class="text-warning-emphasis small">No se encontró ningún producto con este código.</div>
            </div>

            <!-- Sin lookup: solo confirmación del código -->
            <div v-else-if="!lookupFn" class="lookup-result info d-flex align-items-center gap-2 p-3 rounded mb-3">
              <i class="bi bi-info-circle text-primary fs-4"></i>
              <div class="text-muted small">¿Este es el código de barras correcto?</div>
            </div>

            <!-- Botones -->
            <div class="d-flex gap-2">
              <button @click="retry" class="btn btn-outline-secondary flex-fill">
                <i class="bi bi-arrow-counterclockwise me-1"></i>Reintentar
              </button>
              <button @click="confirm" class="btn btn-primary flex-fill">
                <i class="bi bi-check-lg me-1"></i>Confirmar
              </button>
            </div>
          </div>

        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, nextTick, onUnmounted } from 'vue';

export default {
  name: 'BarcodeScanner',
  props: {
    btnText: { type: String, default: 'Escanear código' },
    btnClass: { type: String, default: '' },
    // Función async opcional: (code) => Promise<{ nombre, stock?, precio?, count? } | null>
    // Si se provee, el scanner la llama al detectar y muestra la info antes de confirmar.
    lookupFn: { type: Function, default: null },
  },
  emits: ['detected'],

  setup(props, { emit }) {
    // phase: 'idle' | 'scanning' | 'confirming'
    const phase = ref('idle');
    const detectedCode = ref('');
    const lookupResult = ref(null);
    const lookupLoading = ref(false);
    const videoRef = ref(null);
    let reader = null;
    let detectionLocked = false;

    /** Detiene el stream de la cámara liberando el hardware. */
    const stopCameraStream = () => {
      if (videoRef.value && videoRef.value.srcObject) {
        videoRef.value.srcObject.getTracks().forEach(t => t.stop());
        videoRef.value.srcObject = null;
      }
    };

    /** Detiene el reader de ZXing. */
    const stopReader = () => {
      if (reader) {
        try { reader.reset(); } catch (_) { /* ignore */ }
        reader = null;
      }
    };

    const startScanning = async () => {
      phase.value = 'scanning';
      detectedCode.value = '';
      lookupResult.value = null;
      detectionLocked = false;

      await nextTick();

      try {
        const { BrowserMultiFormatReader, BarcodeFormat } = await import('@zxing/browser');
        const { NotFoundException } = await import('@zxing/library');

        reader = new BrowserMultiFormatReader();

        const hints = new Map();
        hints.set(2, [
          BarcodeFormat.EAN_13, BarcodeFormat.EAN_8,
          BarcodeFormat.CODE_128, BarcodeFormat.CODE_39,
          BarcodeFormat.UPC_A, BarcodeFormat.UPC_E,
        ]);
        reader.setHints(hints);

        const devices = await BrowserMultiFormatReader.listVideoInputDevices();
        if (devices.length === 0) throw new Error('No se encontraron cámaras disponibles');

        // Preferir cámara trasera en mobile
        const backCamera = devices.find(d => /back|rear|environment/i.test(d.label));
        const selectedDeviceId = (backCamera || devices[devices.length - 1]).deviceId;

        reader.decodeFromVideoDevice(selectedDeviceId, videoRef.value, async (result, error) => {
          if (result) {
            if (detectionLocked) return;
            detectionLocked = true;

            const code = result.getText();

            // Parar cámara y reader inmediatamente
            stopReader();
            stopCameraStream();

            detectedCode.value = code;
            phase.value = 'confirming';

            // Ejecutar lookup si se proveyó
            if (props.lookupFn) {
              lookupLoading.value = true;
              try {
                lookupResult.value = await props.lookupFn(code);
              } catch (_) {
                lookupResult.value = null;
              } finally {
                lookupLoading.value = false;
              }
            }
          } else if (error && !(error instanceof NotFoundException)) {
            console.error('Scanner error:', error);
          }
        });

      } catch (e) {
        console.error('Error al inicializar scanner:', e);
        alert('Error al acceder a la cámara: ' + e.message);
        phase.value = 'idle';
      }
    };

    const confirm = () => {
      const code = detectedCode.value;
      close();
      emit('detected', code);
    };

    const retry = async () => {
      detectedCode.value = '';
      lookupResult.value = null;
      await startScanning();
    };

    const close = () => {
      stopReader();
      stopCameraStream();
      phase.value = 'idle';
      detectedCode.value = '';
      lookupResult.value = null;
    };

    onUnmounted(() => {
      close();
    });

    return {
      phase,
      detectedCode,
      lookupResult,
      lookupLoading,
      videoRef,
      startScanning,
      confirm,
      retry,
      close,
    };
  },
};
</script>

<style scoped>
.scanner-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 10001;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scanner-modal {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  width: 90%;
  max-width: 460px;
}

.scanner-header {
  background: var(--primary-color);
  color: white;
}

.scanner-viewport-container {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  background: #000;
}

.scanner-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 10%;
  right: 10%;
  height: 3px;
  background: var(--primary-color);
  box-shadow: 0 0 8px var(--primary-color);
  animation: scanMove 2s ease-in-out infinite;
}

@keyframes scanMove {
  0%, 100% { top: 20%; }
  50% { top: 80%; }
}

.confirmation-area {
  min-height: 180px;
}

.detected-code-box {
  background: #f0f4ff;
  border: 1px solid #c7d7fc;
  border-radius: 10px;
  padding: 12px 16px;
}

.lookup-result {
  border-radius: 10px;
}

.lookup-result.found {
  background: #f0fff4;
  border: 1px solid #b2dfdb;
}

.lookup-result.not-found {
  background: #fffbea;
  border: 1px solid #ffe082;
}

.lookup-result.info {
  background: #f0f4ff;
  border: 1px solid #c7d7fc;
}
</style>
