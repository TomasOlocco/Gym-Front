<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Staff</h1>
        <p>Usuarios del sistema y sus permisos.</p>
      </div>
      <button class="btn btn-primary" @click="editar()"><i class="bi bi-person-plus me-1"></i>Nuevo usuario</button>
    </div>

    <div class="row g-3 mb-3 small">
      <div v-for="(desc, rol) in PERMISOS" :key="rol" class="col-md-4">
        <div class="card card-body h-100"><strong class="mb-1">{{ ROLES[rol] }}</strong><span class="text-secondary">{{ desc }}</span></div>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover">
          <thead><tr><th>Nombre</th><th class="col-oculta-sm">Email</th><th>Rol</th><th class="col-oculta-md">Teléfono</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            <tr v-for="u in usuarios" :key="u.id" :class="{ 'opacity-50': !u.activo }">
              <td class="fw-semibold">{{ nombreCompleto(u) }}<span v-if="u.id === auth.user.id" class="text-secondary small fw-normal"> (vos)</span></td>
              <td class="small col-oculta-sm">{{ u.email }}</td>
              <td><span class="estado-badge" :class="u.rol === 'admin' ? 'bg-soft-primary' : 'bg-soft-info'">{{ ROLES[u.rol] }}</span></td>
              <td class="small col-oculta-md">{{ u.telefono || '—' }}</td>
              <td class="small">{{ u.activo ? 'Activo' : 'Inactivo' }}</td>
              <td class="text-end"><button class="btn btn-sm btn-light" @click="editar(u)"><i class="bi bi-pencil"></i></button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-if="form" :titulo="form.id ? 'Editar usuario' : 'Nuevo usuario'" @cerrar="form = null">
      <form id="form-usuario" class="row g-3" @submit.prevent="guardar">
        <div class="col-md-6"><label class="form-label">Nombre *</label><input v-model="form.nombre" class="form-control" required maxlength="80" /></div>
        <div class="col-md-6"><label class="form-label">Apellido</label><input v-model="form.apellido" class="form-control" maxlength="80" /></div>
        <div class="col-md-6"><label class="form-label">Email *</label><input v-model="form.email" type="email" class="form-control" required maxlength="120" autocomplete="off" /></div>
        <div class="col-md-6"><label class="form-label">Teléfono</label><input v-model="form.telefono" class="form-control" maxlength="40" /></div>
        <div class="col-md-6">
          <label class="form-label">Rol *</label>
          <select v-model="form.rol" class="form-select" :disabled="form.id === auth.user.id">
            <option v-for="(l, k) in ROLES" :key="k" :value="k">{{ l }}</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label">{{ form.id ? 'Nueva contraseña' : 'Contraseña *' }}</label>
          <input v-model="form.password" type="password" class="form-control" :required="!form.id" minlength="6" autocomplete="new-password" :placeholder="form.id ? 'Dejar vacío para no cambiarla' : ''" />
        </div>
        <div v-if="form.id && form.id !== auth.user.id" class="col-12">
          <div class="form-check form-switch">
            <input id="uActivo" v-model="form.activo" class="form-check-input" type="checkbox" />
            <label class="form-check-label" for="uActivo">Usuario activo (puede ingresar al sistema)</label>
          </div>
        </div>
      </form>
      <template #footer>
        <button class="btn btn-light" @click="form = null">Cancelar</button>
        <button class="btn btn-primary" form="form-usuario">Guardar</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api, { errorMsg } from '@/api';
import { auth, ROLES } from '@/stores/auth';
import { toast, toastError } from '@/composables/useUi';
import { nombreCompleto } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';

const PERMISOS = {
  admin: 'Acceso total: finanzas, reportes, planes, staff y configuración.',
  recepcion: 'Socios, ingresos, cobros, membresías y reservas de clases.',
  instructor: 'Ingresos, clases, rutinas, ejercicios y estado del equipamiento. No ve montos.',
};

const usuarios = ref([]);
const form = ref(null);

async function cargar() {
  usuarios.value = (await api.get('/usuarios')).data;
}

function editar(u) {
  form.value = u
    ? { id: u.id, nombre: u.nombre, apellido: u.apellido || '', email: u.email, telefono: u.telefono || '', rol: u.rol, activo: u.activo, password: '' }
    : { nombre: '', apellido: '', email: '', telefono: '', rol: 'recepcion', password: '' };
}

async function guardar() {
  const { id, ...datos } = form.value;
  if (!datos.password) delete datos.password;
  try {
    if (id) await api.patch(`/usuarios/${id}`, datos);
    else await api.post('/usuarios', datos);
    toast('Usuario guardado');
    form.value = null;
    cargar();
  } catch (e) {
    toastError(errorMsg(e));
  }
}

onMounted(cargar);
</script>
