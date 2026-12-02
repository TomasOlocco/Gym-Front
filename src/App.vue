<template>
  <RouterView v-if="!auth.token || route.meta.publica" />

  <div v-else class="app-shell">
    <aside class="sidebar" :class="{ abierta: menuAbierto }">
      <RouterLink to="/" class="brand">
        <span class="brand-logo"><i class="bi bi-lightning-charge-fill"></i></span>
        <span>{{ gym.nombre }}<small>Gestión del gimnasio</small></span>
      </RouterLink>

      <nav>
        <template v-for="seccion in menu" :key="seccion.nombre">
          <div class="nav-section">{{ seccion.nombre }}</div>
          <RouterLink
            v-for="item in seccion.items" :key="item.path" :to="item.path"
            class="nav-item-link" :class="{ 'router-link-active': activo(item.path) }"
          >
            <i class="bi" :class="item.icono"></i>{{ item.titulo }}
          </RouterLink>
        </template>
      </nav>

      <div class="user-box">
        <span class="avatar" style="width: 34px; height: 34px">{{ iniciales(auth.user) }}</span>
        <div class="flex-grow-1 small lh-sm text-truncate">
          <div class="text-white fw-semibold text-truncate">{{ nombreCompleto(auth.user) }}</div>
          <div class="text-secondary">{{ ROLES[auth.user.rol] }}</div>
        </div>
        <button class="btn btn-sm btn-link text-secondary" title="Cambiar contraseña" @click="modalPassword = true">
          <i class="bi bi-key"></i>
        </button>
        <button class="btn btn-sm btn-link text-secondary" title="Cerrar sesión" @click="salir">
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </aside>
    <div class="sidebar-backdrop" :class="{ visible: menuAbierto }" @click="menuAbierto = false"></div>

    <div class="main">
      <header class="topbar">
        <button class="btn btn-light d-lg-none" aria-label="Menú" @click="menuAbierto = true">
          <i class="bi bi-list"></i>
        </button>
        <SocioPicker
          class="flex-grow-1" style="max-width: 440px"
          placeholder="Buscar socio por nombre, DNI o teléfono…"
          :limpiar-al-elegir="true"
          @elegir="(s) => router.push(`/socios/${s.id}`)"
        />
        <div class="ms-auto d-flex gap-2">
          <RouterLink to="/recepcion" class="btn btn-primary">
            <i class="bi bi-door-open me-1"></i><span class="d-none d-sm-inline">Registrar ingreso</span>
          </RouterLink>
        </div>
      </header>

      <main class="content">
        <RouterView :key="route.path" />
      </main>
    </div>
  </div>

  <!-- Toasts -->
  <div class="toast-stack" aria-live="polite">
    <div v-for="t in ui.toasts" :key="t.id" class="app-toast" :class="t.tipo">
      <i class="bi" :class="t.tipo === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'"></i>
      <span>{{ t.mensaje }}</span>
    </div>
  </div>

  <!-- Confirmación -->
  <AppModal v-if="ui.confirm" :titulo="ui.confirm.titulo" size="sm" @cerrar="cerrarConfirm(false)">
    <p class="mb-0">{{ ui.confirm.mensaje }}</p>
    <template #footer>
      <button class="btn btn-light" @click="cerrarConfirm(false)">Cancelar</button>
      <button class="btn" :class="ui.confirm.peligro ? 'btn-danger' : 'btn-primary'" @click="cerrarConfirm(true)">
        {{ ui.confirm.textoOk }}
      </button>
    </template>
  </AppModal>

  <!-- Cambio de contraseña -->
  <AppModal v-if="modalPassword" titulo="Cambiar contraseña" size="sm" @cerrar="modalPassword = false">
    <form id="form-pass" @submit.prevent="cambiarPassword">
      <label class="form-label">Contraseña actual</label>
      <input v-model="pass.actual" type="password" class="form-control mb-3" required autocomplete="current-password" />
      <label class="form-label">Contraseña nueva</label>
      <input v-model="pass.nueva" type="password" class="form-control" required minlength="6" autocomplete="new-password" />
    </form>
    <template #footer>
      <button class="btn btn-light" @click="modalPassword = false">Cancelar</button>
      <button class="btn btn-primary" form="form-pass" :disabled="guardando">Guardar</button>
    </template>
  </AppModal>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api, { errorMsg } from '@/api';
import { auth, logout, ROLES } from '@/stores/auth';
import { gym } from '@/stores/gym';
import { ui, cerrarConfirm, toast, toastError } from '@/composables/useUi';
import { routes, tieneAcceso } from '@/router';
import { iniciales, nombreCompleto } from '@/utils/format';
import AppModal from '@/components/AppModal.vue';
import SocioPicker from '@/components/SocioPicker.vue';

const route = useRoute();
const router = useRouter();
const menuAbierto = ref(false);

watch(() => route.fullPath, () => { menuAbierto.value = false; });

const menu = computed(() => {
  if (!auth.user) return [];
  const secciones = [];
  for (const r of routes) {
    if (!r.meta?.nav || !tieneAcceso(r)) continue;
    let s = secciones.find((x) => x.nombre === r.meta.nav.seccion);
    if (!s) secciones.push((s = { nombre: r.meta.nav.seccion, items: [] }));
    s.items.push({ path: r.path, titulo: r.meta.titulo, icono: r.meta.nav.icono });
  }
  return secciones;
});

const activo = (path) => (path === '/' ? route.path === '/' : route.path.startsWith(path));

watch(() => route.meta.titulo, (t) => {
  document.title = t ? `${t} · ${gym.nombre}` : gym.nombre;
}, { immediate: true });

function salir() {
  logout();
  router.push('/login');
}

const modalPassword = ref(false);
const guardando = ref(false);
const pass = reactive({ actual: '', nueva: '' });

async function cambiarPassword() {
  guardando.value = true;
  try {
    await api.patch('/auth/password', pass);
    toast('Contraseña actualizada');
    modalPassword.value = false;
    Object.assign(pass, { actual: '', nueva: '' });
  } catch (e) {
    toastError(errorMsg(e));
  } finally {
    guardando.value = false;
  }
}
</script>
