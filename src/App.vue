<template>
  <RouterView v-if="!auth.token || route.meta.publica" />

  <div v-else class="app-shell" :class="{ 'menu-mini': menuMini }">
    <aside class="sidebar" :class="{ abierta: menuAbierto }">
      <RouterLink to="/" class="brand" :title="gym.nombre">
        <span class="brand-logo"><i class="bi bi-lightning-charge-fill"></i></span>
        <span>{{ gym.nombre }}<small>Gestión del gimnasio</small></span>
      </RouterLink>

      <nav aria-label="Menú principal">
        <template v-for="seccion in menu" :key="seccion.nombre">
          <div class="nav-section">{{ seccion.nombre }}</div>
          <RouterLink
            v-for="item in seccion.items" :key="item.path" :to="item.path"
            class="nav-item-link" :class="{ 'router-link-active': activo(item.path) }"
            :title="menuMini ? item.titulo : null"
          >
            <i class="bi" :class="item.icono"></i><span class="nav-texto">{{ item.titulo }}</span>
          </RouterLink>
        </template>
      </nav>

      <div class="user-box">
        <span class="avatar" style="width: 34px; height: 34px" :title="nombreCompleto(auth.user)">{{ iniciales(auth.user) }}</span>
        <div class="user-datos flex-grow-1 small lh-sm text-truncate">
          <div class="text-white fw-semibold text-truncate">{{ nombreCompleto(auth.user) }}</div>
          <div class="text-secondary">{{ ROLES[auth.user.rol] }}</div>
        </div>
        <button class="sidebar-btn" title="Cambiar contraseña" aria-label="Cambiar contraseña" @click="modalPassword = true">
          <i class="bi bi-key"></i>
        </button>
        <button class="sidebar-btn" title="Cerrar sesión" aria-label="Cerrar sesión" @click="salir">
          <i class="bi bi-box-arrow-right"></i>
        </button>
      </div>
    </aside>
    <div class="sidebar-backdrop" :class="{ visible: menuAbierto }" @click="menuAbierto = false"></div>

    <div class="main">
      <header class="topbar">
        <button class="icon-btn d-lg-none" aria-label="Abrir el menú" @click="menuAbierto = true">
          <i class="bi bi-list"></i>
        </button>
        <button
          class="icon-btn d-none d-lg-inline-grid" :aria-pressed="menuMini"
          :title="menuMini ? 'Mostrar el menú completo' : 'Achicar el menú (más lugar para la pantalla)'"
          :aria-label="menuMini ? 'Mostrar el menú completo' : 'Achicar el menú'" @click="alternarMenu"
        >
          <i class="bi" :class="menuMini ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'"></i>
        </button>
        <SocioPicker
          class="topbar-buscador"
          placeholder="Buscar socio por nombre, DNI o teléfono…"
          :limpiar-al-elegir="true"
          @elegir="(s) => router.push(`/socios/${s.id}`)"
        />
        <div class="topbar-acciones">
          <RouterLink v-if="route.path !== '/recepcion'" to="/recepcion" class="btn btn-primary" title="Registrar el ingreso de un socio">
            <i class="bi bi-door-open"></i><span class="d-none d-sm-inline ms-1">Registrar ingreso</span>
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
// Menú lateral angosto (sólo íconos) en la PC; se recuerda en este navegador
const menuMini = ref(localStorage.getItem('gym-menu-mini') === '1');

function alternarMenu() {
  menuMini.value = !menuMini.value;
  localStorage.setItem('gym-menu-mini', menuMini.value ? '1' : '0');
}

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
