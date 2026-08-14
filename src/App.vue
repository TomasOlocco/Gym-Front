<template>
  <div id="app">
    <!-- ═══ Banner modo offline ═══ -->
    <div v-if="!isOnline" class="offline-banner">
      <i class="bi bi-wifi-off me-2"></i>
      Sin conexión — navegando con datos en caché. Facturación y pagos no disponibles.
    </div>

    <!-- ═══ Login: sin navbar ═══ -->
    <template v-if="!auth.logueado.value">
      <router-view />
    </template>

    <!-- ═══ App logueada ═══ -->
    <template v-else>
    <!-- ═══ Navbar profesional ═══ -->
    <nav class="navbar navbar-expand-lg navbar-dark fixed-top shadow-sm" :style="{ backgroundColor: tenant.primaryColor }">
      <div class="container-fluid px-3">
        <!-- Logo -->
        <router-link to="/" class="navbar-brand d-flex align-items-center py-1">
          <img :src="tenant.logoUrl" alt="Logo" class="me-2" style="height: 36px;" />
          <span class="fw-bold d-none d-xl-inline text-white" style="font-size: 1.1rem;">{{ tenant.businessName }}</span>
        </router-link>

        <!-- Acciones rápidas mobile -->
        <div class="d-flex align-items-center d-lg-none gap-2">
          <span v-if="auth.esEmpleado.value" class="badge bg-warning text-dark me-1" style="font-size: 0.65rem;">
            <i class="bi bi-eye-slash me-1"></i>Empleado
          </span>
          <router-link to="/alertas" class="text-white position-relative" style="font-size: 1.2rem;">
            <i class="bi bi-bell-fill"></i>
            <span v-if="totalNotificaciones > 0"
              class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style="font-size: 0.55rem;">{{ totalNotificaciones > 9 ? '9+' : totalNotificaciones }}</span>
          </router-link>
          <button class="navbar-toggler border-0 p-1" type="button" @click="menuAbierto = true">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>

        <!-- ═══ Menu Escritorio ═══ -->
        <div class="collapse navbar-collapse d-none d-lg-flex align-items-center" id="desktopMenu">
          <!-- Buscador Desktop -->
          <div class="search-wrapper position-relative flex-grow-1 mx-3" style="max-width: 380px;" ref="searchDesktopRef">
            <form class="d-flex" @submit.prevent="irABusqueda">
              <div class="input-group" style="box-shadow: 0 1px 4px rgba(0,0,0,0.2); border-radius: 6px; overflow: hidden;">
                <span class="input-group-text bg-white border-0 pe-1">
                  <i class="bi bi-search text-muted" style="font-size: 0.85rem;"></i>
                </span>
                <input
                  v-model="busqueda" type="search" class="form-control border-0 ps-0"
                  placeholder="Buscar productos, clientes..."
                  style="background: #fff; color: #333; font-size: 0.875rem; height: 34px;"
                  @input="onBusquedaInput" @focus="mostrarDropdown = true" autocomplete="off"
                />
              </div>
            </form>

            <!-- Dropdown resultados -->
            <div v-if="mostrarDropdown && busqueda.length >= 2 && (resultadosProductos.length > 0 || resultadosClientes.length > 0 || resultadosFunciones.length > 0 || buscandoLive)"
              class="search-dropdown shadow-lg">
              <div v-if="buscandoLive && resultadosFunciones.length === 0" class="text-center py-3">
                <div class="spinner-border spinner-border-sm" :style="{ color: tenant.primaryColor }"></div>
                <small class="text-muted ms-2">Buscando...</small>
              </div>
              <template v-else>
                <div v-if="resultadosFunciones.length > 0">
                  <div class="dropdown-section-title"><i class="bi bi-lightning me-1"></i>Ir a ({{ resultadosFunciones.length }})</div>
                  <button v-for="f in resultadosFunciones.slice(0, 4)" :key="'f-' + f.ruta" class="dropdown-item-custom" @mousedown.prevent="irAFuncion(f)">
                    <div class="d-flex align-items-center gap-2">
                      <i class="bi" :class="f.icono" style="font-size: 1rem; width: 20px; text-align: center;" :style="{ color: tenant.primaryColor }"></i>
                      <strong>{{ f.nombre }}</strong>
                    </div>
                  </button>
                </div>
                <div v-if="resultadosProductos.length > 0">
                  <div class="dropdown-section-title"><i class="bi bi-box-seam me-1"></i>Productos ({{ resultadosProductos.length }})</div>
                  <button v-for="p in resultadosProductos.slice(0, 5)" :key="'p-' + p._id" class="dropdown-item-custom" @mousedown.prevent="irAProducto(p)">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{{ p.nombre }}</strong>
                        <small v-if="p.categoria" class="text-muted d-block">{{ p.categoria.nombre }}</small>
                      </div>
                      <div v-if="auth.esAdmin.value" class="text-end">
                        <span class="badge bg-primary">${{ p.precio }}</span>
                        <span class="badge ms-1" :class="p.stock <= umbralStock ? 'bg-danger' : 'bg-success'">{{ p.stock }}</span>
                      </div>
                      <div v-else class="text-end">
                        <span class="badge" :class="p.stock <= umbralStock ? 'bg-danger' : 'bg-success'">{{ p.stock }}</span>
                      </div>
                    </div>
                  </button>
                </div>
                <div v-if="resultadosClientes.length > 0">
                  <div class="dropdown-section-title"><i class="bi bi-people me-1"></i>Clientes ({{ resultadosClientes.length }})</div>
                  <button v-for="c in resultadosClientes.slice(0, 5)" :key="'c-' + c._id" class="dropdown-item-custom" @mousedown.prevent="irACliente(c)">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{{ c.nombre }} {{ c.apellido || '' }}</strong>
                        <small v-if="c.telefono" class="text-muted d-block"><i class="bi bi-telephone me-1"></i>{{ c.telefono }}</small>
                      </div>
                      <span v-if="c.totalDeuda > 0" class="badge bg-danger">${{ formatMonto(c.totalDeuda) }}</span>
                    </div>
                  </button>
                </div>
                <button class="dropdown-item-custom text-center fw-bold" :style="{ color: tenant.primaryColor }" @mousedown.prevent="irABusqueda">
                  <i class="bi bi-search me-1"></i>Ver todos los resultados
                </button>
              </template>
            </div>
            <div v-if="mostrarDropdown && busqueda.length >= 2 && !buscandoLive && resultadosProductos.length === 0 && resultadosClientes.length === 0 && resultadosFunciones.length === 0 && yaBusco"
              class="search-dropdown shadow-lg">
              <div class="text-center py-3 text-muted"><i class="bi bi-search me-1"></i>Sin resultados para "{{ busqueda }}"</div>
            </div>
          </div>

          <!-- ═══ Nav agrupado ═══ -->
          <ul class="navbar-nav align-items-center gap-0">
            <!-- Inicio -->
            <li class="nav-item">
              <router-link to="/" class="nav-link nav-link-pro"><i class="bi bi-speedometer2 me-1"></i>Inicio</router-link>
            </li>

            <!-- INVENTARIO dropdown -->
            <li class="nav-item dropdown" @mouseenter="openDropdown('inventario')" @mouseleave="closeDropdown('inventario')">
              <a class="nav-link nav-link-pro dropdown-toggle" href="#" role="button" @click.prevent>
                <i class="bi bi-box-seam me-1"></i>Inventario
              </a>
              <ul :class="['dropdown-menu dropdown-menu-pro', { show: dropdowns.inventario }]">
                <li><router-link to="/categorias" class="dropdown-item"><i class="bi bi-tags me-2 text-muted"></i>{{ label('categorias') }}</router-link></li>
                <template v-if="auth.esAdmin.value">
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/stock-bajo" class="dropdown-item"><i class="bi bi-exclamation-triangle me-2 text-warning"></i>Bajo Stock</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/reposicion" class="dropdown-item"><i class="bi bi-boxes me-2 text-muted"></i>Abastecimiento</router-link></li>
                <li><router-link to="/pedidos" class="dropdown-item"><i class="bi bi-clipboard2-check me-2 text-muted"></i>Pedidos Pendientes</router-link></li>
                <li v-if="tenant.features?.suppliers"><router-link to="/proveedores" class="dropdown-item"><i class="bi bi-building me-2 text-muted"></i>{{ label('proveedores') }}</router-link></li>
                </template>
              </ul>
            </li>

            <!-- CLIENTES dropdown -->
            <li class="nav-item dropdown" @mouseenter="openDropdown('clientes')" @mouseleave="closeDropdown('clientes')">
              <a class="nav-link nav-link-pro dropdown-toggle" href="#" role="button" @click.prevent>
                <i class="bi bi-people me-1"></i>Clientes
              </a>
              <ul :class="['dropdown-menu dropdown-menu-pro', { show: dropdowns.clientes }]">
                <li><router-link to="/clientes" class="dropdown-item"><i class="bi bi-people me-2 text-muted"></i>Lista de Clientes</router-link></li>
                <li><router-link to="/alertas" class="dropdown-item">
                  <i class="bi bi-bell me-2 text-muted"></i>Alertas de Pago
                  <span v-if="totalNotificaciones > 0" class="badge bg-danger ms-2" style="font-size: 0.65rem;">{{ totalNotificaciones }}</span>
                </router-link></li>
                <template v-if="auth.esAdmin.value">
                <li><hr class="dropdown-divider"></li>
                <li v-if="moduloActivo('turnos')">
                  <router-link to="/venta/nueva" class="dropdown-item">
                    <i class="bi bi-tools me-2 text-success"></i>Venta y Servicio
                    <small class="d-block text-muted ms-4" style="font-size:0.72rem;">Repuestos + servicios, por patente o cliente</small>
                  </router-link>
                </li>
                <li><router-link to="/devoluciones" class="dropdown-item"><i class="bi bi-arrow-return-left me-2 text-muted"></i>Devoluciones y Cambios</router-link></li>
                <li v-if="moduloActivo('turnos')"><router-link to="/turnos" class="dropdown-item"><i class="bi bi-calendar-week me-2 text-muted"></i>Turnos</router-link></li>
                </template>
              </ul>
            </li>

            <!-- CONTABILIDAD dropdown (admin only) -->
            <li v-if="auth.esAdmin.value" class="nav-item dropdown" @mouseenter="openDropdown('contabilidad')" @mouseleave="closeDropdown('contabilidad')">
              <a class="nav-link nav-link-pro dropdown-toggle" href="#" role="button" @click.prevent>
                <i class="bi bi-calculator me-1"></i>Contabilidad
              </a>
              <ul :class="['dropdown-menu dropdown-menu-pro', { show: dropdowns.contabilidad }]">
                <li v-if="moduloActivo('facturas')"><router-link to="/facturas" class="dropdown-item"><i class="bi bi-receipt-cutoff me-2 text-muted"></i>Facturación ARCA</router-link></li>
                <li v-if="moduloActivo('cheques')"><router-link to="/cheques" class="dropdown-item">
                  <i class="bi bi-bank me-2 text-muted"></i>Cheques
                  <span v-if="chequesProximosVencer > 0" class="badge bg-warning text-dark ms-2" style="font-size: 0.65rem;">{{ chequesProximosVencer }}</span>
                </router-link></li>
                <li v-if="moduloActivo('cuentaCorriente')"><router-link to="/cuenta-corriente" class="dropdown-item"><i class="bi bi-building me-2 text-muted"></i>Cuenta Corriente {{ label('proveedores') }}</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/caja" class="dropdown-item"><i class="bi bi-safe me-2 text-muted"></i>Caja</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/gastos" class="dropdown-item"><i class="bi bi-wallet2 me-2 text-muted"></i>Gastos Fijos</router-link></li>
              </ul>
            </li>

            <!-- REPORTES (admin only) -->
            <li v-if="auth.esAdmin.value" class="nav-item">
              <router-link to="/estadisticas" class="nav-link nav-link-pro"><i class="bi bi-graph-up me-1"></i>Reportes</router-link>
            </li>

            <!-- GESTIÓN dropdown (admin only): Empleados, Actividad, Tareas, Configuración -->
            <li v-if="auth.esAdmin.value" class="nav-item dropdown" @mouseenter="openDropdown('gestion')" @mouseleave="closeDropdown('gestion')">
              <a class="nav-link nav-link-pro dropdown-toggle" href="#" role="button" @click.prevent>
                <i class="bi bi-person-gear me-1"></i>Gestión
              </a>
              <ul :class="['dropdown-menu dropdown-menu-pro', { show: dropdowns.gestion }]">
                <li><router-link to="/empleados" class="dropdown-item"><i class="bi bi-person-badge me-2 text-muted"></i>Empleados</router-link></li>
                <li><router-link to="/actividad" class="dropdown-item"><i class="bi bi-clock-history me-2 text-muted"></i>Actividad</router-link></li>
                <li><router-link to="/tareas" class="dropdown-item"><i class="bi bi-check2-square me-2 text-muted"></i>Tareas del Día</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/configuracion" class="dropdown-item"><i class="bi bi-gear me-2 text-muted"></i>Configuración</router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link to="/terminos" class="dropdown-item"><i class="bi bi-file-earmark-text me-2 text-muted"></i>Términos y Condiciones</router-link></li>
              </ul>
            </li>
            <!-- TAREAS (empleados sin rol admin) -->
            <li v-if="!auth.esAdmin.value" class="nav-item">
              <router-link to="/tareas" class="nav-link nav-link-pro"><i class="bi bi-check2-square me-1"></i>Tareas</router-link>
            </li>
          </ul>

          <!-- Acciones desktop -->
          <div class="ms-auto d-flex align-items-center gap-1">
            <!-- Indicador de modo -->
            <span v-if="auth.esEmpleado.value" class="badge bg-warning text-dark me-2" style="font-size: 0.7rem;">
              <i class="bi bi-eye-slash me-1"></i>Modo Empleado
            </span>

            <!-- Notificaciones -->
            <router-link to="/alertas" class="btn btn-link text-white position-relative p-1" style="font-size: 1.15rem;">
              <i class="bi bi-bell"></i>
              <span v-if="totalNotificaciones > 0"
                class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style="font-size: 0.55rem;">{{ totalNotificaciones > 9 ? '9+' : totalNotificaciones }}</span>
            </router-link>

            <!-- Lock / Unlock -->
            <button class="btn btn-link text-white p-1" style="font-size: 1.15rem;" :title="auth.esAdmin.value ? 'Bloquear (modo empleado)' : 'Desbloquear (modo admin)'" @click="handleLockToggle">
              <i class="bi" :class="auth.esAdmin.value ? 'bi-unlock-fill' : 'bi-lock-fill'"></i>
            </button>

            <!-- Logout -->
            <button class="btn btn-link text-white p-1" style="font-size: 1.15rem;" title="Cerrar sesión" @click="cerrarSesion">
              <i class="bi bi-box-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- ═══ Offcanvas Móvil (profesional con secciones) ═══ -->
    <teleport to="body">
      <div v-if="menuAbierto" class="offcanvas-backdrop" @click="menuAbierto = false"></div>
      <div :class="['offcanvas-menu', { show: menuAbierto }]">
        <!-- Header -->
        <div class="offcanvas-menu-header">
          <div class="d-flex align-items-center">
            <img :src="tenant.logoUrl" alt="Logo" style="height: 28px;" class="me-2" />
            <span class="fw-bold" :style="{ color: tenant.primaryColor }">{{ tenant.businessName }}</span>
          </div>
          <button type="button" class="btn-close" @click="menuAbierto = false"></button>
        </div>
        <div class="offcanvas-menu-body">
          <!-- Modo indicador + acciones -->
          <div class="d-flex gap-2 mb-3">
            <button class="btn btn-sm flex-grow-1" :class="auth.esAdmin.value ? 'btn-outline-warning' : 'btn-outline-success'" @click="handleLockToggle">
              <i class="bi" :class="auth.esAdmin.value ? 'bi-lock' : 'bi-unlock'"></i>
              {{ auth.esAdmin.value ? 'Bloquear' : 'Desbloquear' }}
            </button>
            <button class="btn btn-sm btn-outline-danger" @click="cerrarSesion">
              <i class="bi bi-box-arrow-right"></i> Salir
            </button>
          </div>
          <div v-if="auth.esEmpleado.value" class="alert alert-warning py-1 px-2 mb-3 small">
            <i class="bi bi-eye-slash me-1"></i>Modo empleado — acceso restringido
          </div>
          <!-- Buscador Movil -->
          <div class="position-relative mb-3" ref="searchMobileRef">
            <form class="d-flex" @submit.prevent="buscarMobile">
              <div class="input-group">
                <span class="input-group-text bg-light border-0">
                  <i class="bi bi-search text-muted"></i>
                </span>
                <input v-model="busqueda" type="search" class="form-control border-0 bg-light"
                  placeholder="Buscar..." @input="onBusquedaInput" @focus="mostrarDropdown = true" autocomplete="off" />
              </div>
            </form>
            <div v-if="mostrarDropdown && busqueda.length >= 2 && (resultadosProductos.length > 0 || resultadosClientes.length > 0 || resultadosFunciones.length > 0 || buscandoLive)" class="search-dropdown-mobile shadow">
              <div v-if="buscandoLive && resultadosFunciones.length === 0" class="text-center py-2">
                <div class="spinner-border spinner-border-sm" :style="{ color: tenant.primaryColor }"></div>
              </div>
              <template v-else>
                <div v-if="resultadosFunciones.length > 0">
                  <div class="dropdown-section-title">Ir a</div>
                  <button v-for="f in resultadosFunciones.slice(0, 3)" :key="'mf-' + f.ruta" class="dropdown-item-custom" @mousedown.prevent="irAFuncionMobile(f)">
                    <i class="bi me-2" :class="f.icono"></i><strong>{{ f.nombre }}</strong>
                  </button>
                </div>
                <div v-if="resultadosProductos.length > 0">
                  <div class="dropdown-section-title">Productos</div>
                  <button v-for="p in resultadosProductos.slice(0, 4)" :key="'mp-' + p._id" class="dropdown-item-custom" @mousedown.prevent="irAProductoMobile(p)">
                    <strong>{{ p.nombre }}</strong> <span v-if="auth.esAdmin.value" class="badge bg-primary ms-2">${{ p.precio }}</span>
                  </button>
                </div>
                <div v-if="resultadosClientes.length > 0">
                  <div class="dropdown-section-title">Clientes</div>
                  <button v-for="c in resultadosClientes.slice(0, 4)" :key="'mc-' + c._id" class="dropdown-item-custom" @mousedown.prevent="irAClienteMobile(c)">
                    <strong>{{ c.nombre }} {{ c.apellido || '' }}</strong>
                  </button>
                </div>
                <button class="dropdown-item-custom text-center fw-bold" :style="{ color: tenant.primaryColor }" @mousedown.prevent="buscarMobile">Ver todos</button>
              </template>
            </div>
          </div>

          <!-- Inicio -->
          <router-link to="/" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-speedometer2"></i><span>Dashboard</span>
          </router-link>

          <!-- Sección: INVENTARIO -->
          <div class="mobile-section-label">INVENTARIO</div>
          <router-link to="/categorias" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-tags"></i><span>{{ label('categorias') }}</span>
          </router-link>
          <template v-if="auth.esAdmin.value">
          <router-link to="/stock-bajo" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-exclamation-triangle"></i><span>Bajo Stock</span>
          </router-link>
          <router-link to="/reposicion" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-boxes"></i><span>Abastecimiento</span>
          </router-link>
          <router-link to="/pedidos" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-clipboard2-check"></i><span>Pedidos Pendientes</span>
          </router-link>
          <router-link v-if="tenant.features?.suppliers" to="/proveedores" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-building"></i><span>{{ label('proveedores') }}</span>
          </router-link>
          </template>

          <!-- Sección: CLIENTES -->
          <div class="mobile-section-label">CLIENTES</div>
          <router-link to="/clientes" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-people"></i><span>Lista de Clientes</span>
          </router-link>
          <router-link v-if="auth.esAdmin.value && moduloActivo('turnos')" to="/venta/nueva" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-tools text-success"></i><span>Venta y Servicio</span>
          </router-link>
          <router-link to="/alertas" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-bell"></i><span>Alertas de Pago</span>
            <span v-if="totalNotificaciones > 0" class="badge bg-danger ms-auto">{{ totalNotificaciones }}</span>
          </router-link>
          <router-link v-if="auth.esAdmin.value" to="/devoluciones" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-arrow-return-left"></i><span>Devoluciones y Cambios</span>
          </router-link>
          <router-link v-if="auth.esAdmin.value && moduloActivo('turnos')" to="/turnos" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-calendar-week"></i><span>Turnos</span>
          </router-link>

          <!-- Sección: CONTABILIDAD (admin only) -->
          <template v-if="auth.esAdmin.value">
          <div class="mobile-section-label">CONTABILIDAD</div>
          <router-link v-if="moduloActivo('facturas')" to="/facturas" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-receipt-cutoff"></i><span>Facturación ARCA</span>
          </router-link>
          <router-link v-if="moduloActivo('cheques')" to="/cheques" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-bank"></i><span>Cheques</span>
            <span v-if="chequesProximosVencer > 0" class="badge bg-warning text-dark ms-auto">{{ chequesProximosVencer }}</span>
          </router-link>
          <router-link v-if="moduloActivo('cuentaCorriente')" to="/cuenta-corriente" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-building"></i><span>Cta. Cte. {{ label('proveedores') }}</span>
          </router-link>
          <router-link to="/caja" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-safe"></i><span>Caja</span>
          </router-link>
          <router-link to="/gastos" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-wallet2"></i><span>Gastos Fijos</span>
          </router-link>

          <!-- Sección: REPORTES -->
          <div class="mobile-section-label">REPORTES</div>
          <router-link to="/estadisticas" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-graph-up"></i><span>Estadísticas</span>
          </router-link>

          <!-- Sección: GESTIÓN (admin only) -->
          <div class="mobile-section-label">GESTIÓN</div>
          <router-link to="/empleados" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-person-badge"></i><span>Empleados</span>
          </router-link>
          <router-link to="/actividad" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-clock-history"></i><span>Registro de Actividad</span>
          </router-link>
          <router-link to="/tareas" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-check2-square"></i><span>Tareas del Día</span>
          </router-link>
          <router-link to="/configuracion" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-gear"></i><span>Configuración</span>
          </router-link>
          </template>

          <!-- TAREAS (empleados que no son admin) -->
          <div v-if="!auth.esAdmin.value" class="mobile-section-label">TAREAS</div>
          <router-link v-if="!auth.esAdmin.value" to="/tareas" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-check2-square"></i><span>Tareas del Día</span>
          </router-link>

          <!-- LEGAL -->
          <div class="mobile-section-label">INFO</div>
          <router-link to="/terminos" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-file-earmark-text"></i><span>Términos y Condiciones</span>
          </router-link>
          <router-link to="/contacto" class="mobile-nav-item" @click="menuAbierto = false">
            <i class="bi bi-envelope"></i><span>Contacto</span>
          </router-link>
        </div>
      </div>
    </teleport>

    <!-- Contenido principal -->
    <div class="main-content">
      <router-view />
    </div>

    <!-- ═══ Modal Desbloqueo Admin ═══ -->
    <div v-if="modalDesbloqueo" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,.5)">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content">
          <div class="modal-header py-2">
            <h6 class="modal-title fw-bold">
              <i class="bi bi-shield-lock me-2" style="color: var(--primary-color)"></i>Desbloquear Admin
            </h6>
            <button class="btn-close btn-close-sm" @click="modalDesbloqueo = false"></button>
          </div>
          <div class="modal-body text-center">
            <p class="small text-muted mb-3">Ingresá el PIN de administrador para acceder al modo completo</p>
            <input
              v-model="pinDesbloqueo" type="password" class="form-control form-control-sm text-center"
              maxlength="6" placeholder="PIN admin" autofocus
              @keyup.enter="intentarDesbloqueo"
            >
            <div v-if="pinDesbloqueoError" class="alert alert-danger py-1 px-2 small mt-2 mb-0">{{ pinDesbloqueoError }}</div>
          </div>
          <div class="modal-footer py-2 justify-content-center">
            <button class="btn btn-sm btn-secondary" @click="modalDesbloqueo = false">Cancelar</button>
            <button class="btn btn-sm btn-tenant-primary" :disabled="desbloqueando || !pinDesbloqueo" @click="intentarDesbloqueo">
              <span v-if="desbloqueando" class="spinner-border spinner-border-sm me-1"></span>
              Desbloquear
            </button>
          </div>
        </div>
      </div>
    </div>

    </template><!-- fin v-else (logueado) -->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { contarAlertas } from '@/services/alertaService';
import { buscarGlobal } from '@/services/productoService';
import { useTenant, loadTenantConfig } from '@/composables/useTenant';
import { useTenantConfig } from '@/composables/useTenantConfig';
import { useAuth, logout as doLogout } from '@/composables/useAuth';

const auth = useAuth();
const umbralStock = auth.umbralStock;
const router = useRouter();
const tenant = useTenant();
const { moduloActivo, label } = useTenantConfig();
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// ── Offline indicator ──
const isOnline = ref(navigator.onLine);

const busqueda = ref('');
const alertasNoLeidas = ref(0);
const cuotasVencidas = ref(0);
const pedidosAtrasados = ref(0);
const chequesProximosVencer = ref(0);
const totalNotificaciones = ref(0);
const menuAbierto = ref(false);
let intervaloAlertas = null;


function cerrarSesion() {
  doLogout();
  router.push('/login');
}

// Dropdowns escritorio
const dropdowns = reactive({ inventario: false, clientes: false, contabilidad: false, gestion: false });
let dropdownTimers = {};

function openDropdown(name) {
  clearTimeout(dropdownTimers[name]);
  dropdowns[name] = true;
}
function closeDropdown(name) {
  dropdownTimers[name] = setTimeout(() => { dropdowns[name] = false; }, 150);
}

// Búsqueda en tiempo real
const resultadosProductos = ref([]);
const resultadosClientes = ref([]);
const buscandoLive = ref(false);
const mostrarDropdown = ref(false);
const yaBusco = ref(false);
let debounceTimer = null;

const searchDesktopRef = ref(null);
const searchMobileRef = ref(null);

// Funciones / navegación rápida para búsqueda global
const funcionesNav = [
  { nombre: 'Categorías', ruta: '/categorias', icono: 'bi-tags', keywords: ['categorias', 'productos', 'inventario'] },
  { nombre: 'Bajo Stock', ruta: '/stock-bajo', icono: 'bi-exclamation-triangle', keywords: ['bajo', 'stock', 'faltante', 'reponer'], admin: true },
  { nombre: 'Movimientos de Stock', ruta: '/movimientos-stock', icono: 'bi-arrow-down-up', keywords: ['movimientos', 'stock', 'ingreso', 'egreso'], admin: true },
  { nombre: 'Abastecimiento', ruta: '/reposicion', icono: 'bi-boxes', keywords: ['reponer', 'reposicion', 'comprar', 'proveedor', 'pedidos', 'abastecimiento'], admin: true },
  { nombre: 'Pedidos Pendientes', ruta: '/pedidos', icono: 'bi-clipboard2-check', keywords: ['pedidos', 'pendientes', 'compras'], admin: true },
  { nombre: 'Proveedores', ruta: '/proveedores', icono: 'bi-building', keywords: ['proveedores', 'proveedor'], admin: true },
  { nombre: 'Clientes', ruta: '/clientes', icono: 'bi-people', keywords: ['clientes', 'cliente', 'lista'] },
  { nombre: 'Alertas de Pago', ruta: '/alertas', icono: 'bi-bell', keywords: ['alertas', 'pago', 'notificaciones', 'vencimiento'] },
  { nombre: 'Devoluciones y Cambios', ruta: '/devoluciones', icono: 'bi-arrow-return-left', keywords: ['devoluciones', 'cambio', 'prenda', 'talle', 'color', 'ropa'], admin: true },
  { nombre: 'Turnos', ruta: '/turnos', icono: 'bi-calendar-week', keywords: ['turnos', 'turno', 'agenda', 'cita', 'calendario', 'appointment'], admin: true },
  { nombre: 'Venta y Servicio', ruta: '/venta/nueva', icono: 'bi-tools', keywords: ['venta', 'servicio', 'aceite', 'filtro', 'repuesto', 'cliente', 'nueva venta'], admin: true },
  { nombre: 'Configuración', ruta: '/configuracion', icono: 'bi-gear', keywords: ['configuracion', 'arca', 'facturacion', 'mercadopago', 'webhook', 'cert'], admin: true },
  { nombre: 'Facturación ARCA', ruta: '/facturas', icono: 'bi-receipt-cutoff', keywords: ['facturas', 'facturacion', 'arca', 'afip'], admin: true },
  { nombre: 'Cheques', ruta: '/cheques', icono: 'bi-bank', keywords: ['cheques', 'cheque', 'banco'], admin: true },
  { nombre: 'Caja', ruta: '/caja', icono: 'bi-safe', keywords: ['caja', 'apertura', 'cierre', 'cajero'], admin: true },
  { nombre: 'Gastos Fijos', ruta: '/gastos', icono: 'bi-wallet2', keywords: ['gastos', 'fijos', 'alquiler', 'servicios'], admin: true },
  { nombre: 'Estadísticas', ruta: '/estadisticas', icono: 'bi-graph-up', keywords: ['estadisticas', 'reportes', 'balance', 'ventas', 'graficos'], admin: true },
  { nombre: 'Empleados', ruta: '/empleados', icono: 'bi-person-badge', keywords: ['empleados', 'sueldos', 'personal'], admin: true },
  { nombre: 'Actividad', ruta: '/actividad', icono: 'bi-clock-history', keywords: ['actividad', 'historial', 'registro'], admin: true },
  { nombre: 'Tareas del Día', ruta: '/tareas', icono: 'bi-check2-square', keywords: ['tareas', 'pendientes', 'dia', 'hacer'] },
  { nombre: 'Libro de Cuentas', ruta: '/libro-cuentas', icono: 'bi-journal-bookmark', keywords: ['libro', 'cuentas', 'contabilidad'], admin: true },
];

const resultadosFunciones = ref([]);

const filtrarFunciones = (texto) => {
  const q = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return funcionesNav.filter(f => {
    if (f.admin && !auth.esAdmin.value) return false;
    const nombre = f.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (nombre.includes(q)) return true;
    return f.keywords.some(k => k.includes(q));
  });
};

const onBusquedaInput = () => {
  clearTimeout(debounceTimer);
  yaBusco.value = false;

  if (busqueda.value.length < 2) {
    resultadosProductos.value = [];
    resultadosClientes.value = [];
    resultadosFunciones.value = [];
    mostrarDropdown.value = false;
    return;
  }

  // Funciones se filtran instantáneamente (sin debounce)
  resultadosFunciones.value = filtrarFunciones(busqueda.value);

  buscandoLive.value = true;
  mostrarDropdown.value = true;

  debounceTimer = setTimeout(async () => {
    try {
      const { data } = await buscarGlobal(busqueda.value);
      resultadosProductos.value = data.productos || [];
      resultadosClientes.value = data.clientes || [];
    } catch (e) {
      console.error('Error en búsqueda live:', e);
    } finally {
      buscandoLive.value = false;
      yaBusco.value = true;
    }
  }, 300);
};

const irAFuncion = (f) => {
  cerrarDropdown();
  busqueda.value = '';
  router.push(f.ruta);
};

const irAFuncionMobile = (f) => {
  menuAbierto.value = false;
  irAFuncion(f);
};

const formatMonto = (monto) =>
  Number(monto || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

const cerrarDropdown = () => {
  mostrarDropdown.value = false;
};

const irABusqueda = () => {
  const q = busqueda.value.trim();
  if (q) {
    cerrarDropdown();
    router.push({ name: 'busquedas', query: { q } });
  }
};

const irAProducto = (p) => {
  cerrarDropdown();
  busqueda.value = '';
  if (p.categoriaId || p.categoria?._id) {
    router.push({ name: 'ProductosPorCategoria', params: { categoriaId: p.categoriaId || p.categoria._id } });
  } else {
    router.push({ name: 'busquedas', query: { q: p.nombre } });
  }
};

const irACliente = (c) => {
  cerrarDropdown();
  busqueda.value = '';
  router.push({ name: 'clienteDetalle', params: { id: c._id } });
};

const irAProductoMobile = (p) => {
  menuAbierto.value = false;
  irAProducto(p);
};

const irAClienteMobile = (c) => {
  menuAbierto.value = false;
  irACliente(c);
};

function buscarMobile() {
  irABusqueda();
  menuAbierto.value = false;
}

async function cargarContadorAlertas() {
  try {
    const { data } = await contarAlertas();
    alertasNoLeidas.value = data.noLeidas || 0;
    cuotasVencidas.value = data.cuotasVencidas || 0;
    pedidosAtrasados.value = data.pedidosAtrasados || 0;
    chequesProximosVencer.value = (data.chequesProximosVencer || 0) + (data.chequesRechazados || 0);
    totalNotificaciones.value = data.totalNotificaciones || data.noLeidas || 0;
  } catch (e) {
    // Silenciar errores de polling
  }
}

const handleClickOutside = (e) => {
  const desktop = searchDesktopRef.value;
  const mobile = searchMobileRef.value;
  if (desktop && !desktop.contains(e.target) && (!mobile || !mobile.contains(e.target))) {
    cerrarDropdown();
  }
  if (!desktop && mobile && !mobile.contains(e.target)) {
    cerrarDropdown();
  }
};

onMounted(async () => {
  await loadTenantConfig();
  cargarContadorAlertas();
  intervaloAlertas = setInterval(cargarContadorAlertas, 30000);
  document.addEventListener('click', handleClickOutside);
  window.addEventListener('online', () => { isOnline.value = true; });
  window.addEventListener('offline', () => { isOnline.value = false; });
});

onUnmounted(() => {
  if (intervaloAlertas) clearInterval(intervaloAlertas);
  document.removeEventListener('click', handleClickOutside);
  window.removeEventListener('online', () => { isOnline.value = true; });
  window.removeEventListener('offline', () => { isOnline.value = false; });
  clearTimeout(debounceTimer);
});
</script>

<style>
:root {
  --primary-color: #FF8F00;
  --primary-dark: #E65100;
  --primary-light: #FFF3E0;
  --primary-contrast: #FFFFFF;
  --secondary-color: #1664DA;
  --navbar-height: 56px;
}

body {
  background-color: #f5f6fa !important;
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* ===== Offline banner ===== */
.offline-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  background: #d32f2f;
  color: white;
  text-align: center;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 6px 12px;
  letter-spacing: 0.01em;
}

/* ===== Main content ===== */
.main-content {
  padding-top: calc(var(--navbar-height) + 16px);
  padding-left: 1rem;
  padding-right: 1rem;
  padding-bottom: 2rem;
  max-width: 1320px;
  margin: 0 auto;
}

/* ===== Navbar pro ===== */
.navbar {
  min-height: var(--navbar-height) !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}

.nav-link-pro {
  color: rgba(255,255,255,0.85) !important;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 16px 12px !important;
  transition: color 0.15s, background 0.15s;
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}

.nav-link-pro:hover,
.nav-link-pro.router-link-active {
  color: #fff !important;
  background: rgba(255,255,255,0.1);
  border-bottom-color: rgba(255,255,255,0.6);
}

/* ===== Dropdown pro ===== */
.dropdown-menu-pro {
  border: none;
  border-radius: 8px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  padding: 6px 0;
  margin-top: 0 !important;
  min-width: 220px;
  animation: fadeInDropdown 0.15s ease;
}

@keyframes fadeInDropdown {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

.dropdown-menu-pro .dropdown-item {
  font-size: 0.875rem;
  padding: 8px 16px;
  color: #333;
  transition: background 0.12s;
}

.dropdown-menu-pro .dropdown-item:hover {
  background: var(--primary-light);
  color: var(--primary-dark);
}

.dropdown-menu-pro .dropdown-item i {
  width: 20px;
  text-align: center;
}

.dropdown-menu-pro .dropdown-divider {
  margin: 4px 12px;
  border-color: #eee;
}

/* ===== Search Dropdown ===== */
.search-wrapper {
  position: relative;
}

.search-dropdown,
.search-dropdown-mobile {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 0 0 8px 8px;
  z-index: 10000;
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-top: none;
}

.search-dropdown-mobile {
  max-height: 280px;
}

.dropdown-section-title {
  padding: 6px 14px 4px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #999;
  letter-spacing: 0.5px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
}

.dropdown-item-custom {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px 14px;
  border: none;
  background: white;
  cursor: pointer;
  font-size: 0.85rem;
  transition: background 0.12s;
  border-bottom: 1px solid #f5f5f5;
}

.dropdown-item-custom:hover {
  background: var(--primary-light);
}

.dropdown-item-custom:last-child {
  border-bottom: none;
}

/* ===== Offcanvas móvil ===== */
.offcanvas-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  z-index: 9998;
  backdrop-filter: blur(2px);
}

.offcanvas-menu {
  position: fixed;
  top: 0;
  left: -300px;
  width: 300px;
  height: 100%;
  background: #fff;
  z-index: 9999;
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  overflow-y: auto;
  box-shadow: 4px 0 24px rgba(0,0,0,0.15);
}

.offcanvas-menu.show {
  left: 0;
}

.offcanvas-menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #eee;
  background: #fafafa;
}

.offcanvas-menu-body {
  padding: 12px 16px 24px;
}

/* Mobile nav items */
.mobile-section-label {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #999;
  padding: 16px 8px 6px;
  margin-top: 4px;
  border-top: 1px solid #f0f0f0;
}

.mobile-section-label:first-of-type {
  border-top: none;
}

.mobile-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  color: #444;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  border-radius: 6px;
  transition: background 0.12s, color 0.12s;
}

.mobile-nav-item:hover {
  background: var(--primary-light);
  color: var(--primary-dark);
}

.mobile-nav-item.router-link-exact-active {
  background: var(--primary-light);
  color: var(--primary-color);
  font-weight: 600;
}

.mobile-nav-item i {
  font-size: 1.1rem;
  width: 22px;
  text-align: center;
  color: #888;
}

.mobile-nav-item.router-link-exact-active i {
  color: var(--primary-color);
}
</style>
