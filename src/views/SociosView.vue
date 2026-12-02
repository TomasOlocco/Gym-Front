<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Socios</h1>
        <p>{{ filtrados.length }} {{ filtrados.length === 1 ? 'socio' : 'socios' }}</p>
      </div>
      <button v-if="puede('recepcion')" class="btn btn-primary" @click="modalNuevo = true">
        <i class="bi bi-person-plus me-1"></i>Nuevo socio
      </button>
    </div>

    <div class="card">
      <div class="card-body d-flex flex-wrap gap-3 align-items-center border-bottom">
        <div class="chip-filtros">
          <button
            v-for="f in FILTROS" :key="f.valor"
            class="btn" :class="filtro === f.valor ? 'btn-dark' : 'btn-light'"
            @click="cambiarFiltro(f.valor)"
          >
            {{ f.label }}
          </button>
        </div>
        <div class="position-relative ms-auto" style="min-width: 240px">
          <i class="bi bi-funnel position-absolute text-secondary" style="left: 0.75rem; top: 50%; transform: translateY(-50%)"></i>
          <input v-model="texto" type="search" class="form-control" style="padding-left: 2.2rem" placeholder="Filtrar por nombre, DNI o teléfono" />
        </div>
      </div>

      <div v-if="cargando" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
      <div v-else-if="!filtrados.length" class="empty-state">
        <i class="bi bi-people"></i>No hay socios para mostrar.
      </div>
      <div v-else class="table-responsive">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Socio</th>
              <th class="d-none d-md-table-cell">Contacto</th>
              <th>Plan</th>
              <th>Vence</th>
              <th>Estado</th>
              <th v-if="puede('recepcion')" class="num">Saldo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in visibles" :key="s.id" class="clickable" @click="router.push(`/socios/${s.id}`)">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <span class="avatar" style="width: 34px; height: 34px; font-size: 0.78rem">{{ iniciales(s) }}</span>
                  <div class="lh-sm">
                    <div class="fw-semibold">{{ s.apellido }}, {{ s.nombre }}</div>
                    <small class="text-secondary">{{ s.dni ? `DNI ${s.dni}` : '—' }}</small>
                  </div>
                </div>
              </td>
              <td class="d-none d-md-table-cell small">{{ s.telefono || '—' }}</td>
              <td class="small">{{ s.plan || '—' }}</td>
              <td class="small text-nowrap">
                {{ s.vence ? fecha(s.vence) : '—' }}
                <div v-if="s.diasRestantes !== null && s.estado !== 'baja'" class="text-secondary" style="font-size: 0.75rem">
                  {{ s.diasRestantes >= 0 ? `faltan ${s.diasRestantes} d` : `hace ${-s.diasRestantes} d` }}
                </div>
              </td>
              <td><EstadoBadge :estado="s.estado" /></td>
              <td v-if="puede('recepcion')" class="num" :class="{ 'text-danger fw-semibold': s.saldo > 0 }">
                {{ s.saldo > 0 ? money(s.saldo) : '—' }}
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="filtrados.length > visibles.length" class="text-center p-3 border-top">
          <button class="btn btn-light" @click="limite += 100">Mostrar más ({{ filtrados.length - visibles.length }} restantes)</button>
        </div>
      </div>
    </div>

    <SocioFormModal v-if="modalNuevo" @cerrar="modalNuevo = false" @guardado="(s) => router.push(`/socios/${s.id}`)" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '@/api';
import { puede } from '@/stores/auth';
import { fecha, iniciales, money } from '@/utils/format';
import EstadoBadge from '@/components/EstadoBadge.vue';
import SocioFormModal from '@/components/SocioFormModal.vue';

const FILTROS = [
  { valor: 'todos', label: 'Todos' },
  { valor: 'activo', label: 'Activos' },
  { valor: 'por_vencer', label: 'Por vencer' },
  { valor: 'vencido', label: 'Vencidos' },
  { valor: 'sin_plan', label: 'Sin plan' },
  { valor: 'deuda', label: 'Con saldo' },
  { valor: 'baja', label: 'Bajas' },
];

const route = useRoute();
const router = useRouter();
const socios = ref([]);
const cargando = ref(true);
const texto = ref('');
const limite = ref(100);
const modalNuevo = ref(false);
const filtro = ref(FILTROS.some((f) => f.valor === route.query.estado) ? route.query.estado : 'todos');

async function cargar() {
  cargando.value = true;
  try {
    const { data } = await api.get('/socios', { params: { estado: filtro.value === 'baja' ? 'baja' : undefined } });
    socios.value = data;
  } finally {
    cargando.value = false;
  }
}

function cambiarFiltro(valor) {
  const recargar = (valor === 'baja') !== (filtro.value === 'baja');
  filtro.value = valor;
  limite.value = 100;
  router.replace({ query: valor === 'todos' ? {} : { estado: valor } });
  if (recargar) cargar();
}

const filtrados = computed(() => {
  const t = texto.value.trim().toLowerCase();
  return socios.value.filter((s) => {
    if (filtro.value === 'deuda' && !(s.saldo > 0)) return false;
    if (!['todos', 'deuda', 'baja'].includes(filtro.value) && s.estado !== filtro.value) return false;
    if (!t) return true;
    return `${s.nombre} ${s.apellido} ${s.dni || ''} ${s.telefono || ''}`.toLowerCase().includes(t);
  });
});
const visibles = computed(() => filtrados.value.slice(0, limite.value));

watch(texto, () => { limite.value = 100; });
onMounted(cargar);
</script>
