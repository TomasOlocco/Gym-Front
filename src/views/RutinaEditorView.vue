<template>
  <div v-if="cargando" class="text-center py-5"><div class="spinner-border text-primary"></div></div>

  <div v-else>
    <RouterLink to="/rutinas" class="small text-secondary d-inline-block mb-2"><i class="bi bi-arrow-left me-1"></i>Rutinas</RouterLink>
    <div class="page-header">
      <h1>{{ esNueva ? 'Nueva rutina' : f.nombre }}</h1>
      <div v-if="editable" class="d-flex gap-2">
        <RouterLink to="/rutinas" class="btn btn-light">Cancelar</RouterLink>
        <button class="btn btn-primary" form="form-rutina" :disabled="guardando"><i class="bi bi-check-lg me-1"></i>Guardar rutina</button>
      </div>
    </div>

    <form id="form-rutina" @submit.prevent="guardar">
      <fieldset :disabled="!editable">
        <div class="card card-body mb-3">
          <div class="row g-3">
            <div class="col-md-5">
              <label class="form-label">Nombre *</label>
              <input v-model="f.nombre" class="form-control" required maxlength="80" placeholder="Ej: Hipertrofia 4 días" />
            </div>
            <div class="col-md-4">
              <label class="form-label">Objetivo</label>
              <input v-model="f.objetivo" class="form-control" maxlength="120" placeholder="Ej: ganar masa muscular" />
            </div>
            <div class="col-md-3">
              <label class="form-label">Nivel</label>
              <select v-model="f.nivel" class="form-select">
                <option value="">—</option>
                <option v-for="(l, k) in NIVELES" :key="k" :value="k">{{ l }}</option>
              </select>
            </div>
            <div class="col-12">
              <label class="form-label">Indicaciones generales</label>
              <textarea v-model="f.descripcion" class="form-control" rows="2" maxlength="1000" placeholder="Entrada en calor, progresión, cardio, etc."></textarea>
            </div>
          </div>
        </div>

        <div v-for="dia in dias" :key="dia" class="card mb-3">
          <div class="card-header">
            <span>Día {{ dia }}</span>
            <button v-if="editable && dias.length > 1" type="button" class="btn btn-sm btn-link text-danger" @click="quitarDia(dia)">Quitar día</button>
          </div>
          <div class="table-responsive">
            <table class="table table-sm align-middle">
              <thead>
                <tr><th style="min-width: 220px">Ejercicio</th><th style="width: 80px">Series</th><th style="width: 100px">Reps</th><th style="width: 100px">Peso</th><th style="width: 100px">Desc. (s)</th><th style="min-width: 160px">Notas</th><th v-if="editable" style="width: 96px"></th></tr>
              </thead>
              <tbody>
                <tr v-for="(e, i) in delDia(dia)" :key="e._k">
                  <td>
                    <select v-model="e.ejercicioId" class="form-select form-select-sm" required>
                      <option :value="null" disabled>Elegí un ejercicio</option>
                      <optgroup v-for="(lista, grupo) in ejerciciosPorGrupo" :key="grupo" :label="grupo">
                        <option v-for="x in lista" :key="x.id" :value="x.id">{{ x.nombre }}</option>
                      </optgroup>
                    </select>
                  </td>
                  <td><input v-model.number="e.series" type="number" min="1" class="form-control form-control-sm" /></td>
                  <td><input v-model="e.repeticiones" class="form-control form-control-sm" maxlength="20" /></td>
                  <td><input v-model="e.peso" class="form-control form-control-sm" maxlength="20" placeholder="—" /></td>
                  <td><input v-model.number="e.descansoSeg" type="number" min="0" step="15" class="form-control form-control-sm" /></td>
                  <td><input v-model="e.notas" class="form-control form-control-sm" maxlength="200" /></td>
                  <td v-if="editable" class="text-nowrap">
                    <button type="button" class="btn btn-sm btn-light" :disabled="i === 0" aria-label="Subir" @click="mover(e, -1)"><i class="bi bi-arrow-up"></i></button>
                    <button type="button" class="btn btn-sm btn-light" aria-label="Quitar" @click="quitar(e)"><i class="bi bi-x-lg"></i></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="editable" class="card-body py-2">
            <button type="button" class="btn btn-sm btn-light" @click="agregar(dia)"><i class="bi bi-plus-lg me-1"></i>Agregar ejercicio</button>
          </div>
        </div>
      </fieldset>
    </form>

    <button v-if="editable" type="button" class="btn btn-outline-secondary" @click="agregarDia"><i class="bi bi-plus-lg me-1"></i>Agregar día</button>

    <div v-if="asignaciones.length" class="card mt-4">
      <div class="card-header">Socios con esta rutina</div>
      <RouterLink v-for="a in asignaciones" :key="a.id" :to="`/socios/${a.socio.id}`" class="list-row clickable">
        <span class="avatar" style="width: 30px; height: 30px; font-size: 0.72rem">{{ iniciales(a.socio) }}</span>
        {{ a.socio.apellido }}, {{ a.socio.nombre }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api, { errorMsg } from '@/api';
import { puede } from '@/stores/auth';
import { toast, toastError } from '@/composables/useUi';
import { NIVELES, iniciales } from '@/utils/format';

const props = defineProps({ id: { type: String, required: true } });
const router = useRouter();

const esNueva = props.id === 'nueva';
const editable = puede('instructor');
const cargando = ref(true);
const guardando = ref(false);
const catalogo = ref([]);
const asignaciones = ref([]);
const f = reactive({ nombre: '', objetivo: '', nivel: '', descripcion: '' });
const items = ref([]);
const diasExtra = ref([]);
let seq = 0;

const nuevoItem = (dia) => ({ _k: ++seq, ejercicioId: null, dia, series: 3, repeticiones: '10', peso: '', descansoSeg: 60, notas: '' });

const dias = computed(() => {
  const set = new Set([...items.value.map((e) => e.dia), ...diasExtra.value]);
  if (!set.size) set.add(1);
  return [...set].sort((a, b) => a - b);
});
const delDia = (dia) => items.value.filter((e) => e.dia === dia);

const ejerciciosPorGrupo = computed(() => {
  const g = {};
  for (const e of catalogo.value) (g[e.grupoMuscular] ||= []).push(e);
  return g;
});

function agregar(dia) {
  items.value.push(nuevoItem(dia));
}

function agregarDia() {
  const nuevo = Math.max(...dias.value) + 1;
  diasExtra.value.push(nuevo);
  agregar(nuevo);
}

function quitarDia(dia) {
  items.value = items.value.filter((e) => e.dia !== dia);
  diasExtra.value = diasExtra.value.filter((d) => d !== dia);
  // renumera los días siguientes para que queden consecutivos
  for (const e of items.value) if (e.dia > dia) e.dia -= 1;
  diasExtra.value = diasExtra.value.map((d) => (d > dia ? d - 1 : d));
}

function quitar(e) {
  items.value.splice(items.value.indexOf(e), 1);
}

function mover(e, d) {
  const delMismoDia = delDia(e.dia);
  const otro = delMismoDia[delMismoDia.indexOf(e) + d];
  if (!otro) return;
  const a = items.value.indexOf(e);
  const b = items.value.indexOf(otro);
  [items.value[a], items.value[b]] = [items.value[b], items.value[a]];
}

onMounted(async () => {
  try {
    catalogo.value = (await api.get('/ejercicios')).data;
    if (esNueva) {
      agregar(1);
    } else {
      const { data } = await api.get(`/rutinas/${props.id}`);
      Object.assign(f, { nombre: data.nombre, objetivo: data.objetivo || '', nivel: data.nivel || '', descripcion: data.descripcion || '' });
      items.value = data.ejercicios.map((e) => ({ _k: ++seq, ejercicioId: e.ejercicioId, dia: e.dia, series: e.series, repeticiones: e.repeticiones, peso: e.peso || '', descansoSeg: e.descansoSeg, notas: e.notas || '' }));
      asignaciones.value = data.asignaciones;
    }
  } catch (e) {
    toastError(errorMsg(e));
    router.replace('/rutinas');
  } finally {
    cargando.value = false;
  }
});

async function guardar() {
  if (!items.value.length) return toastError('Agregá al menos un ejercicio');
  guardando.value = true;
  const orden = [...items.value].sort((a, b) => a.dia - b.dia);
  const payload = { ...f, ejercicios: orden.map(({ _k, ...e }) => e) };
  try {
    if (esNueva) await api.post('/rutinas', payload);
    else await api.put(`/rutinas/${props.id}`, payload);
    toast('Rutina guardada');
    router.push('/rutinas');
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
