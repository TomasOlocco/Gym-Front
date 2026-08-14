<template>
  <div class="container mt-4">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
      <h1 class="fw-bold mb-0 text-tenant">
        <i class="bi bi-calendar-week me-2"></i>Turnos
      </h1>
      <div class="d-flex gap-2">
        <button @click="semanaAnterior" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-chevron-left"></i>
        </button>
        <span class="btn btn-outline-dark btn-sm disabled">
          {{ formatFecha(inicioSemana) }} — {{ formatFecha(finSemana) }}
        </span>
        <button @click="semanaSiguiente" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-chevron-right"></i>
        </button>
        <button @click="irAHoy" class="btn btn-sm btn-tenant">Hoy</button>
        <button @click="mostrarFormulario = true" class="btn btn-sm btn-outline-success">
          <i class="bi bi-plus-lg me-1"></i>Nuevo turno
        </button>
      </div>
    </div>

    <appSpinner v-if="cargando">Cargando turnos...</appSpinner>

    <!-- Vista semanal -->
    <div v-else class="row g-2">
      <div v-for="dia in diasSemana" :key="dia.fecha" class="col">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-header text-center py-2"
            :class="esHoy(dia.fecha) ? 'bg-tenant text-white' : 'bg-light'">
            <small class="fw-bold d-block">{{ dia.nombreDia }}</small>
            <span class="fw-bold">{{ dia.numero }}</span>
          </div>
          <div class="card-body p-2" style="min-height: 200px; max-height: 400px; overflow-y: auto;">
            <div
              v-for="turno in turnosPorDia(dia.fecha)"
              :key="turno.id"
              class="rounded p-2 mb-2 border-start border-3 cursor-pointer"
              :class="claseTurno(turno.estado)"
              @click="verDetalle(turno)"
              style="cursor: pointer; font-size: 0.85rem;"
            >
              <div class="fw-bold">{{ horaCorta(turno.fecha) }}</div>
              <div>{{ turno.clienteNombre }}</div>
              <small v-if="turno.vehiculo" class="text-muted d-block">
                {{ turno.vehiculo.marca }} {{ turno.vehiculo.modelo }} — {{ turno.vehiculo.patente }}
              </small>
              <small class="text-muted">{{ turno.descripcion }}</small>
              <div class="mt-1">
                <span class="badge" :class="badgeEstado(turno.estado)" style="font-size: 0.65rem;">
                  {{ turno.estado }}
                </span>
              </div>
            </div>
            <!-- Slot vacío -->
            <div v-if="turnosPorDia(dia.fecha).length === 0" class="text-center text-muted py-4">
              <i class="bi bi-calendar-plus d-block mb-1"></i>
              <small>Sin turnos</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear turno -->
    <div v-if="mostrarFormulario" class="modal-overlay">
      <div class="modal-box" style="max-width: 500px; width: 95%;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0"><i class="bi bi-calendar-plus me-2"></i>Nuevo Turno</h5>
          <button @click="mostrarFormulario = false" class="btn-close"></button>
        </div>
        <div class="row g-3">
          <div class="col-12">
            <label class="form-label fw-semibold">Cliente</label>
            <input type="text" class="form-control" v-model="busquedaCliente" placeholder="Buscar cliente..." @input="buscarClientes" />
            <div v-if="clientesResultado.length > 0" class="list-group mt-1" style="max-height: 150px; overflow-y: auto;">
              <button v-for="c in clientesResultado" :key="c._id"
                class="list-group-item list-group-item-action py-1"
                @click="seleccionarCliente(c)">
                {{ c.nombre }} {{ c.apellido || '' }}
              </button>
            </div>
            <small v-if="nuevoTurno.clienteNombre" class="text-success">
              <i class="bi bi-check-circle me-1"></i>{{ nuevoTurno.clienteNombre }}
            </small>
          </div>
          <div class="col-12" v-if="vehiculosCliente.length > 0">
            <label class="form-label fw-semibold">Vehículo</label>
            <select v-model="nuevoTurno.vehiculoId" class="form-select">
              <option :value="null">— Sin vehículo —</option>
              <option v-for="v in vehiculosCliente" :key="v.id" :value="v.id">
                {{ v.patente }} — {{ v.marca }} {{ v.modelo }}
              </option>
            </select>
          </div>
          <div class="col-7">
            <label class="form-label fw-semibold">Fecha y hora</label>
            <input type="datetime-local" v-model="nuevoTurno.fecha" class="form-control" />
          </div>
          <div class="col-5">
            <label class="form-label fw-semibold">Duración (min.)</label>
            <input type="number" v-model.number="nuevoTurno.duracionMin" class="form-control" min="15" step="15" />
          </div>
          <div class="col-12">
            <label class="form-label fw-semibold">Descripción</label>
            <input type="text" v-model="nuevoTurno.descripcion" class="form-control" placeholder="Ej: Cambio de aceite" />
          </div>
          <div class="col-12">
            <label class="form-label fw-semibold">Notas</label>
            <textarea v-model="nuevoTurno.notas" class="form-control" rows="2" placeholder="Opcional"></textarea>
          </div>
          <div class="col-12 d-flex justify-content-end gap-2">
            <button @click="mostrarFormulario = false" class="btn btn-outline-secondary">Cancelar</button>
            <button @click="crearNuevoTurno" class="btn btn-tenant" :disabled="creando || !nuevoTurno.clienteId || !nuevoTurno.fecha">
              <span v-if="creando" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check-lg me-1"></i>Crear turno
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal detalle turno -->
    <div v-if="turnoDetalle" class="modal-overlay">
      <div class="modal-box" style="max-width: 500px; width: 95%;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0"><i class="bi bi-calendar-check me-2"></i>Turno #{{ turnoDetalle.id }}</h5>
          <button @click="turnoDetalle = null" class="btn-close"></button>
        </div>
        <div class="mb-2">
          <strong>Cliente:</strong> {{ turnoDetalle.clienteNombre }}
        </div>
        <div v-if="turnoDetalle.vehiculo" class="mb-2">
          <strong>Vehículo:</strong> {{ turnoDetalle.vehiculo.patente }} — {{ turnoDetalle.vehiculo.marca }} {{ turnoDetalle.vehiculo.modelo }}
        </div>
        <div class="mb-2">
          <strong>Fecha:</strong> {{ new Date(turnoDetalle.fecha).toLocaleString('es-AR') }}
        </div>
        <div class="mb-2"><strong>Duración:</strong> {{ turnoDetalle.duracionMin }} minutos</div>
        <div class="mb-2"><strong>Descripción:</strong> {{ turnoDetalle.descripcion || '—' }}</div>
        <div class="mb-2"><strong>Notas:</strong> {{ turnoDetalle.notas || '—' }}</div>
        <div class="mb-3">
          <strong>Estado:</strong>
          <span class="badge ms-1" :class="badgeEstado(turnoDetalle.estado)">{{ turnoDetalle.estado }}</span>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button v-if="turnoDetalle.estado === 'pendiente'" @click="cambiarEstado(turnoDetalle.id, 'en_curso')" class="btn btn-sm btn-warning" :disabled="cambiandoEstado">
            <i class="bi bi-play me-1"></i>Iniciar
          </button>
          <button v-if="turnoDetalle.estado === 'pendiente' || turnoDetalle.estado === 'en_curso'" @click="cambiarEstado(turnoDetalle.id, 'cancelado')" class="btn btn-sm btn-outline-danger" :disabled="cambiandoEstado">
            <i class="bi bi-x-circle me-1"></i>Cancelar
          </button>
          <button v-if="turnoDetalle.estado === 'en_curso'" @click="cambiarEstado(turnoDetalle.id, 'completado')" class="btn btn-sm btn-success" :disabled="cambiandoEstado">
            <i class="bi bi-check-circle me-1"></i>Completar
          </button>
          <button v-if="!turnoDetalle.orden && (turnoDetalle.estado === 'pendiente' || turnoDetalle.estado === 'en_curso')" @click="generarOrden(turnoDetalle.id)" class="btn btn-sm btn-tenant" :disabled="cambiandoEstado">
            <i class="bi bi-clipboard-plus me-1"></i>Crear orden de trabajo
          </button>
          <button v-if="turnoDetalle.orden" @click="irAOrden(turnoDetalle.orden.id)" class="btn btn-sm btn-outline-primary">
            <i class="bi bi-clipboard-check me-1"></i>Ver orden #{{ turnoDetalle.orden.id }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { obtenerTurnosSemana, crearTurno, cambiarEstadoTurno, crearOrdenDesdeTurno } from '@/services/turnoService';
import { obtenerVehiculos } from '@/services/vehiculoService';
import { buscarGlobal } from '@/services/productoService';
import appSpinner from '@/components/appSpinner.vue';

export default {
  name: 'TurnosView',
  components: { appSpinner },

  setup() {
    const router = useRouter();
    const cargando = ref(false);
    const creando = ref(false);
    const cambiandoEstado = ref(false);
    const turnos = ref([]);
    const mostrarFormulario = ref(false);
    const turnoDetalle = ref(null);

    // Semana
    const offsetSemana = ref(0);
    const hoy = new Date();

    const inicioSemana = computed(() => {
      const d = new Date(hoy);
      d.setDate(d.getDate() - d.getDay() + 1 + offsetSemana.value * 7); // lunes
      d.setHours(0, 0, 0, 0);
      return d;
    });

    const finSemana = computed(() => {
      const d = new Date(inicioSemana.value);
      d.setDate(d.getDate() + 6);
      return d;
    });

    const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const diasSemana = computed(() => {
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(inicioSemana.value);
        d.setDate(d.getDate() + i);
        return {
          fecha: d.toISOString().split('T')[0],
          nombreDia: DIAS[i],
          numero: d.getDate(),
        };
      });
    });

    const esHoy = (fecha) => new Date().toISOString().split('T')[0] === fecha;

    const semanaAnterior = () => { offsetSemana.value--; cargar(); };
    const semanaSiguiente = () => { offsetSemana.value++; cargar(); };
    const irAHoy = () => { offsetSemana.value = 0; cargar(); };

    // Carga
    const cargar = async () => {
      cargando.value = true;
      try {
        const desde = inicioSemana.value.toISOString().split('T')[0];
        const hasta = finSemana.value.toISOString().split('T')[0];
        const { data } = await obtenerTurnosSemana(desde, hasta);
        turnos.value = data;
      } catch (e) {
        console.error('Error cargando turnos:', e);
      } finally {
        cargando.value = false;
      }
    };

    const turnosPorDia = (fecha) => {
      return turnos.value.filter(t => t.fecha && t.fecha.startsWith(fecha))
        .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    };

    // Helpers
    const horaCorta = (fecha) => new Date(fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    const formatFecha = (d) => d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });

    const claseTurno = (estado) => ({
      'border-warning bg-warning bg-opacity-10': estado === 'pendiente',
      'border-primary bg-primary bg-opacity-10': estado === 'en_curso',
      'border-success bg-success bg-opacity-10': estado === 'completado',
      'border-secondary bg-light text-muted': estado === 'cancelado',
    });

    const badgeEstado = (estado) => ({
      'bg-warning text-dark': estado === 'pendiente',
      'bg-primary': estado === 'en_curso',
      'bg-success': estado === 'completado',
      'bg-secondary': estado === 'cancelado',
    });

    // Formulario nuevo turno
    const busquedaCliente = ref('');
    const clientesResultado = ref([]);
    const vehiculosCliente = ref([]);
    let debounce = null;

    const nuevoTurno = ref({
      clienteId: null,
      clienteNombre: '',
      vehiculoId: null,
      fecha: '',
      duracionMin: 60,
      descripcion: '',
      notas: '',
    });

    const buscarClientes = () => {
      clearTimeout(debounce);
      if (busquedaCliente.value.length < 2) { clientesResultado.value = []; return; }
      debounce = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(busquedaCliente.value);
          clientesResultado.value = data.clientes || [];
        } catch (e) { clientesResultado.value = []; }
      }, 300);
    };

    const seleccionarCliente = async (c) => {
      nuevoTurno.value.clienteId = c._id;
      nuevoTurno.value.clienteNombre = `${c.nombre} ${c.apellido || ''}`;
      clientesResultado.value = [];
      busquedaCliente.value = '';
      // Cargar vehículos del cliente
      try {
        const { data } = await obtenerVehiculos(c._id);
        vehiculosCliente.value = data;
      } catch (e) { vehiculosCliente.value = []; }
    };

    const crearNuevoTurno = async () => {
      creando.value = true;
      try {
        await crearTurno({
          clienteId: nuevoTurno.value.clienteId,
          vehiculoId: nuevoTurno.value.vehiculoId,
          fecha: nuevoTurno.value.fecha,
          duracionMin: nuevoTurno.value.duracionMin,
          descripcion: nuevoTurno.value.descripcion,
          notas: nuevoTurno.value.notas,
        });
        mostrarFormulario.value = false;
        nuevoTurno.value = { clienteId: null, clienteNombre: '', vehiculoId: null, fecha: '', duracionMin: 60, descripcion: '', notas: '' };
        vehiculosCliente.value = [];
        await cargar();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al crear turno');
      } finally {
        creando.value = false;
      }
    };

    // Detalle
    const verDetalle = (turno) => { turnoDetalle.value = turno; };

    const cambiarEstado = async (id, estado) => {
      cambiandoEstado.value = true;
      try {
        await cambiarEstadoTurno(id, estado);
        turnoDetalle.value = null;
        await cargar();
      } catch (e) {
        alert(e.response?.data?.error || 'Error al cambiar estado');
      } finally {
        cambiandoEstado.value = false;
      }
    };

    const generarOrden = async (turnoId) => {
      cambiandoEstado.value = true;
      try {
        const { data } = await crearOrdenDesdeTurno(turnoId);
        turnoDetalle.value = null;
        router.push({ name: 'ordenTrabajo', params: { id: data.id } });
      } catch (e) {
        alert(e.response?.data?.error || 'Error al crear orden');
      } finally {
        cambiandoEstado.value = false;
      }
    };

    const irAOrden = (id) => {
      turnoDetalle.value = null;
      router.push({ name: 'ordenTrabajo', params: { id } });
    };

    onMounted(cargar);

    return {
      cargando, creando, cambiandoEstado,
      turnos, mostrarFormulario, turnoDetalle,
      inicioSemana, finSemana, diasSemana,
      esHoy, semanaAnterior, semanaSiguiente, irAHoy,
      turnosPorDia, horaCorta, formatFecha,
      claseTurno, badgeEstado,
      busquedaCliente, clientesResultado, vehiculosCliente,
      nuevoTurno, buscarClientes, seleccionarCliente,
      crearNuevoTurno, verDetalle, cambiarEstado, generarOrden, irAOrden,
    };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}
.modal-box {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.3);
}
</style>
