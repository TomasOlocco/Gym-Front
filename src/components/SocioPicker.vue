<template>
  <div class="picker" @focusout="onFocusOut">
    <div class="position-relative">
      <i class="bi bi-search position-absolute text-secondary" style="left: 0.8rem; top: 50%; transform: translateY(-50%)"></i>
      <input
        ref="input"
        v-model="q"
        type="search"
        class="form-control"
        :class="inputClass"
        style="padding-left: 2.3rem"
        :placeholder="placeholder"
        :autofocus="autofocus"
        autocomplete="off"
        @input="buscar"
        @focus="abierto = true"
        @keydown.down.prevent="mover(1)"
        @keydown.up.prevent="mover(-1)"
        @keydown.enter.prevent="elegirActivo"
        @keydown.esc="abierto = false"
      />
    </div>
    <div v-if="abierto && q.trim().length >= 2" class="picker-menu">
      <div v-if="cargando && !resultados.length" class="p-3 text-secondary small">Buscando…</div>
      <div v-else-if="!resultados.length" class="p-3 text-secondary small">Sin resultados para “{{ q }}”</div>
      <button
        v-for="(s, i) in resultados" :key="s.id" type="button"
        class="picker-item" :class="{ activo: i === indice }"
        @mousedown.prevent="elegir(s)"
      >
        <span class="avatar" style="width: 32px; height: 32px; font-size: 0.75rem">{{ iniciales(s) }}</span>
        <span class="flex-grow-1 lh-sm">
          <span class="fw-semibold">{{ s.apellido }}, {{ s.nombre }}</span>
          <small class="d-block text-secondary">{{ s.dni ? `DNI ${s.dni}` : s.telefono || 'Sin DNI' }}</small>
        </span>
        <EstadoBadge :estado="s.estado" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '@/api';
import { iniciales } from '@/utils/format';
import EstadoBadge from './EstadoBadge.vue';

const props = defineProps({
  placeholder: { type: String, default: 'Buscar socio…' },
  limpiarAlElegir: { type: Boolean, default: false },
  autofocus: { type: Boolean, default: false },
  inputClass: { type: String, default: '' },
  enterDni: { type: Boolean, default: false },
});
const emit = defineEmits(['elegir', 'dni']);

const q = ref('');
const resultados = ref([]);
const cargando = ref(false);
const abierto = ref(false);
const indice = ref(0);
const input = ref(null);
let timer = null;
let pedido = 0;

function buscar() {
  clearTimeout(timer);
  const texto = q.value.trim();
  if (texto.length < 2) {
    resultados.value = [];
    return;
  }
  timer = setTimeout(async () => {
    const n = ++pedido;
    cargando.value = true;
    try {
      const { data } = await api.get('/socios', { params: { q: texto, limit: 8 } });
      if (n === pedido) {
        resultados.value = data;
        indice.value = 0;
      }
    } finally {
      if (n === pedido) cargando.value = false;
    }
  }, 200);
}

function mover(d) {
  if (!resultados.value.length) return;
  indice.value = (indice.value + d + resultados.value.length) % resultados.value.length;
}

function elegirActivo() {
  const texto = q.value.trim();
  // DNI completo + Enter → ingreso directo, sin elegir de la lista
  if (/^\d{6,}$/.test(texto) && props.enterDni) {
    emit('dni', texto);
    q.value = '';
    resultados.value = [];
    return;
  }
  const s = resultados.value[indice.value];
  if (s) elegir(s);
}

function elegir(s) {
  emit('elegir', s);
  abierto.value = false;
  q.value = props.limpiarAlElegir ? '' : `${s.apellido}, ${s.nombre}`;
  if (props.limpiarAlElegir) resultados.value = [];
}

function onFocusOut(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) abierto.value = false;
}

defineExpose({
  focus: () => input.value?.focus(),
  limpiar: () => { q.value = ''; resultados.value = []; },
});
</script>
