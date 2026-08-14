<template>
  <div class="container mt-3 pb-5" style="max-width: 1200px;">

    <!-- Header compacto -->
    <div class="text-center mb-3 position-relative">
      <h4 class="fw-bold mb-1 text-tenant">{{ tenant.businessName }}</h4>
      <div class="d-flex align-items-center justify-content-center gap-2">
        <small class="text-muted">{{ fechaHoy }}</small>
        <button class="btn btn-sm btn-outline-secondary py-0 px-2 rounded-pill" @click="cargarDatos" :disabled="cargando" style="font-size: 0.75rem;">
          <i class="bi bi-arrow-repeat" :class="{'spin-anim': cargando}"></i> Sincronizar
        </button>
      </div>
    </div>

    <!-- Botón principal: Abrir Caja o Venta Rápida (full width) -->
    <div class="mb-3">
      <template v-if="auth.esAdmin.value">
        <button v-if="!cajaAbierta" class="btn btn-success w-100 py-3 fw-bold shadow" style="font-size: 1.2rem;" @click="modalApertura = true">
          <i class="bi bi-unlock-fill me-2"></i>Abrir Caja
        </button>
        <template v-else>
          <button class="btn btn-success w-100 py-3 fw-bold shadow mb-2" style="font-size: 1.3rem;" @click="abrirVentaRapida">
            <i class="bi bi-upc-scan me-2"></i>Venta Rápida
          </button>
          <button class="btn btn-outline-danger w-100 py-2" @click="prepararCierre">
            <i class="bi bi-lock me-1"></i>Cerrar Caja
            <span class="badge bg-danger ms-2">{{ horasAbierta }}h abierta</span>
          </button>
        </template>
      </template>
      <template v-else-if="cajaAbierta">
        <button class="btn btn-success w-100 py-3 fw-bold shadow" style="font-size: 1.3rem;" @click="abrirVentaRapida">
          <i class="bi bi-upc-scan me-2"></i>Venta Rápida
        </button>
      </template>
      <div v-else class="alert alert-warning text-center mb-0 py-2">
        <i class="bi bi-lock me-1"></i>Caja cerrada — avisá al admin para abrir
      </div>
    </div>

    <!-- Spinner -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-tenant" role="status"></div>
    </div>

    <template v-else>
      <!-- Métricas compactas -->
      <div class="row g-2 mb-3">
        <div class="col-6 col-md-3">
          <div class="dash-stat">
            <span class="dash-stat-value text-tenant">{{ stats.totalVentas }}</span>
            <span class="dash-stat-label">Ventas hoy</span>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="dash-stat">
            <span class="dash-stat-value text-success">${{ formatMonto(stats.totalCobrado) }}</span>
            <span class="dash-stat-label">Cobrado hoy</span>
          </div>
        </div>
        <template v-if="auth.esAdmin.value">
          <div class="col-6 col-md-3">
            <div class="dash-stat">
              <span class="dash-stat-value" :class="ganancia >= 0 ? 'text-success' : 'text-danger'">${{ formatMonto(ganancia) }}</span>
              <span class="dash-stat-label">Ganancia hoy</span>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="dash-stat">
              <span class="dash-stat-value text-danger">${{ formatMonto(stats.deudaTotal) }}</span>
              <span class="dash-stat-label">Deuda total</span>
            </div>
          </div>
        </template>
      </div>

      <!-- Accesos rápidos (grid de iconos) -->
      <div class="row g-2 mb-3">
        <div class="col-4 col-md-2">
          <router-link to="/bot" class="dash-shortcut position-relative" style="overflow: visible;">
            <span class="position-absolute top-0 start-100 translate-middle badge bg-warning text-dark rounded-pill border border-white" style="font-size: 0.55rem; z-index: 5; margin-left: -10px;">Dev</span>
            <i class="bi bi-robot text-primary"></i>
            <small>OmniBot</small>
          </router-link>
        </div>
        <div class="col-4 col-md-2">
          <router-link to="/categorias" class="dash-shortcut">
            <i class="bi bi-tags text-success"></i>
            <small>{{ label('productos') }}</small>
          </router-link>
        </div>
        <div class="col-4 col-md-2">
          <router-link to="/clientes" class="dash-shortcut">
            <i class="bi bi-people text-warning"></i>
            <small>Clientes</small>
          </router-link>
        </div>
        <template v-if="auth.esAdmin.value">
          <div class="col-4 col-md-2">
            <router-link to="/estadisticas" class="dash-shortcut">
              <i class="bi bi-graph-up text-info"></i>
              <small>Estadísticas</small>
            </router-link>
          </div>
          <div class="col-4 col-md-2">
            <router-link to="/stock-bajo" class="dash-shortcut">
              <i class="bi bi-box-seam text-danger"></i>
              <small>Bajo stock</small>
            </router-link>
          </div>
          <div class="col-4 col-md-2">
            <router-link to="/caja" class="dash-shortcut">
              <i class="bi bi-cash-stack text-tenant"></i>
              <small>Caja</small>
            </router-link>
          </div>
          <div class="col-4 col-md-2">
            <router-link to="/libro-cuentas" class="dash-shortcut">
              <i class="bi bi-journal-bookmark text-tenant"></i>
              <small>Libro</small>
            </router-link>
          </div>
          <div v-if="moduloActivo('turnos')" class="col-4 col-md-2">
            <router-link to="/venta/nueva" class="dash-shortcut">
              <i class="bi bi-tools text-success"></i>
              <small>Venta y Servicio</small>
            </router-link>
          </div>
        </template>
      </div>

      <!-- Sugerencias de negocio (admin only) -->
      <div v-if="auth.esAdmin.value && sugerencias.length > 0" class="card border-0 shadow-sm mb-3">
        <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
          <h6 class="mb-0 fw-bold"><i class="bi bi-lightbulb-fill me-2 text-warning"></i>Sugerencias</h6>
        </div>
        <div class="list-group list-group-flush">
          <div
            v-for="(s, i) in sugerencias.slice(0, 6)"
            :key="i"
            class="list-group-item py-2 px-3"
          >
            <div class="d-flex align-items-start gap-2">
              <i
                class="bi mt-1 flex-shrink-0"
                :class="{
                  'bi-exclamation-circle-fill text-danger': s.tipo === 'alerta',
                  'bi-graph-up-arrow text-success': s.tipo === 'oportunidad',
                  'bi-info-circle-fill text-info': s.tipo === 'info',
                }"
              ></i>
              <div class="flex-grow-1" style="font-size:0.85rem;">
                <div>{{ s.mensaje }}</div>
                <router-link v-if="s.ruta" :to="s.ruta" class="text-tenant fw-semibold" style="font-size:0.78rem;">
                  {{ s.accion }} →
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top deudores compacto (admin only, max 5) -->
      <div v-if="auth.esAdmin.value && topDeudores.length > 0" class="card border-0 shadow-sm mb-3">
        <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
          <h6 class="mb-0 fw-bold"><i class="bi bi-person-exclamation me-2 text-danger"></i>Deudores</h6>
          <router-link to="/clientes" class="btn btn-sm btn-outline-secondary py-0 px-2">Ver todos</router-link>
        </div>
        <div class="list-group list-group-flush">
          <router-link
            v-for="c in topDeudores.slice(0, 5)"
            :key="c._id"
            :to="{ name: 'clienteDetalle', params: { id: c._id } }"
            class="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-2"
          >
            <span class="fw-semibold" style="font-size:0.9rem;">{{ c.nombre }} {{ c.apellido }}</span>
            <span class="badge bg-danger">${{ formatMonto(c.deuda) }}</span>
          </router-link>
        </div>
      </div>

      <!-- Cotización dólar compacta -->
      <div v-if="dolar && dolar.length > 0" class="card border-0 shadow-sm mb-3">
        <div class="card-header bg-white py-2">
          <h6 class="mb-0 fw-bold"><i class="bi bi-currency-dollar me-2 text-success"></i>Dólar hoy</h6>
        </div>
        <div class="card-body py-2 px-3">
          <div class="row g-2">
            <div v-for="d in dolar.filter(x => ['oficial','blue','tarjeta'].includes(x.casa))" :key="d.casa" class="col-4 text-center">
              <small class="text-muted text-capitalize d-block">{{ d.nombre }}</small>
              <span class="fw-bold" style="font-size:1.1rem;">${{ formatMonto(d.venta) }}</span>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Alertas dashboard card (admin, cuando hay alguna) -->
    <div v-if="auth.esAdmin.value && alertasDash.length > 0 && !cargando" class="card border-0 shadow-sm mb-3">
      <div class="card-header bg-white py-2 d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-bold"><i class="bi bi-bell-fill me-2 text-danger"></i>Alertas</h6>
        <router-link to="/alertas" class="btn btn-sm btn-outline-secondary py-0 px-2">Ver todas</router-link>
      </div>
      <div class="list-group list-group-flush">
        <router-link
          v-for="(a, i) in alertasDash.slice(0, 5)"
          :key="i"
          :to="a.ruta || '/alertas'"
          class="list-group-item list-group-item-action py-2 px-3"
        >
          <div class="d-flex align-items-start gap-2">
            <i class="bi mt-1 flex-shrink-0" :class="[a.icono, 'text-' + a.color]"></i>
            <div class="flex-grow-1" style="font-size:0.85rem;">
              <div class="fw-semibold">{{ a.titulo }}</div>
              <div class="text-muted" style="font-size:0.78rem;">{{ a.mensaje }}</div>
              <div v-if="a.detalle" class="text-muted" style="font-size:0.72rem;">{{ a.detalle }}</div>
            </div>
          </div>
        </router-link>
      </div>
    </div>

    <!-- Toast container (alertas emergentes) -->
    <teleport to="body">
      <div class="toast-container-dash">
        <transition-group name="toast-slide">
          <div
            v-for="toast in alertasVisibles"
            :key="toast.id"
            class="toast-dash shadow-lg"
            :class="'toast-' + toast.color"
            @click="descartarToast(toast.id)"
          >
            <div class="d-flex align-items-start gap-2">
              <i class="bi fs-5" :class="[toast.icono, 'text-' + toast.color]"></i>
              <div class="flex-grow-1">
                <div class="fw-bold" style="font-size:0.85rem;">{{ toast.titulo }}</div>
                <div style="font-size:0.78rem;">{{ toast.mensaje }}</div>
              </div>
              <button class="btn-close btn-close-sm" @click.stop="descartarToast(toast.id)"></button>
            </div>
          </div>
        </transition-group>
      </div>
    </teleport>

    <!-- Modal Apertura de Caja -->
    <teleport to="body">
      <div v-if="modalApertura" class="modal-backdrop-caja" @click.self="modalApertura = false">
        <div class="modal-caja-content shadow-lg">
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center" style="background: var(--primary-color); color: white; border-radius: 12px 12px 0 0;">
            <h6 class="mb-0 fw-bold"><i class="bi bi-unlock-fill me-2"></i>Apertura de Caja</h6>
            <button type="button" class="btn-close btn-close-white btn-close-sm" @click="modalApertura = false"></button>
          </div>
          <div class="p-3">
            <p class="small text-muted mb-3">Contá el dinero disponible e ingresá el fondo inicial.</p>
            <div class="mb-3">
              <label class="form-label small fw-semibold mb-1">Fondo de caja (efectivo inicial) *</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text">$</span>
                <input v-model.number="formApertura.montoApertura" type="number" step="0.01" min="0" class="form-control" placeholder="0.00" autofocus />
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold mb-1">Cajero</label>
              <select v-model="formApertura.cajero" class="form-select form-select-sm">
                <option value="">— Seleccionar cajero —</option>
                <option value="Administrador">Administrador</option>
                <option v-for="emp in listaEmpleados" :key="emp.id" :value="emp.nombre + (emp.apellido ? ' ' + emp.apellido : '')">
                  {{ emp.nombre }} {{ emp.apellido || '' }}
                </option>
              </select>
            </div>
            <div>
              <label class="form-label small fw-semibold mb-1">Observaciones</label>
              <textarea v-model="formApertura.observaciones" class="form-control form-control-sm" rows="2" placeholder="Notas..."></textarea>
            </div>
          </div>
          <div class="p-3 border-top d-flex justify-content-end gap-2">
            <button class="btn btn-light btn-sm" @click="modalApertura = false">Cancelar</button>
            <button class="btn btn-success btn-sm" :disabled="guardandoCaja || formApertura.montoApertura === null" @click="abrirCaja">
              <span v-if="guardandoCaja" class="spinner-border spinner-border-sm me-1"></span>
              <i class="bi bi-unlock me-1"></i>Abrir Caja
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- Modal Cierre de Caja -->
    <teleport to="body">
      <div v-if="modalCierre" class="modal-backdrop-caja" @click.self="modalCierre = false">
        <div class="modal-caja-content shadow-lg" style="max-width: 520px;">
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center" style="background: #dc3545; color: white; border-radius: 12px 12px 0 0;">
            <h6 class="mb-0 fw-bold"><i class="bi bi-lock-fill me-2"></i>Cierre de Caja</h6>
            <button type="button" class="btn-close btn-close-white btn-close-sm" @click="modalCierre = false"></button>
          </div>
          <div class="p-3">
            <div class="alert alert-light py-2 px-3 mb-3" style="font-size: 0.85rem;">
              <div class="fw-semibold mb-1"><i class="bi bi-pc-display me-1"></i> Según el sistema:</div>
              <div class="d-flex justify-content-between">
                <span>Ventas del turno:</span>
                <span class="fw-bold">{{ resumenCaja?.cantidadVentas ?? 0 }} ventas</span>
              </div>
              <div v-if="resumenCaja?.ventasEfectivo" class="d-flex justify-content-between text-success">
                <span><i class="bi bi-cash me-1"></i>Efectivo:</span>
                <span>${{ formatMontoCaja(resumenCaja.ventasEfectivo) }}</span>
              </div>
              <div v-if="resumenCaja?.ventasTarjeta" class="d-flex justify-content-between text-info">
                <span><i class="bi bi-credit-card me-1"></i>Tarjeta:</span>
                <span>${{ formatMontoCaja(resumenCaja.ventasTarjeta) }}</span>
              </div>
              <div v-if="resumenCaja?.ventasMP" class="d-flex justify-content-between" style="color:#009ee3">
                <span><i class="bi bi-phone me-1"></i>MP / Transf.:</span>
                <span>${{ formatMontoCaja(resumenCaja.ventasMP) }}</span>
              </div>
              <div v-if="resumenCaja?.ventasCuenta" class="d-flex justify-content-between text-warning">
                <span><i class="bi bi-clock-history me-1"></i>Cta. corriente:</span>
                <span>${{ formatMontoCaja(resumenCaja.ventasCuenta) }}</span>
              </div>
              <hr class="my-1">
              <div class="d-flex justify-content-between">
                <span>Total facturado:</span>
                <span class="fw-bold">${{ formatMontoCaja(resumenCaja?.ventasTotal ?? 0) }}</span>
              </div>
              <div class="d-flex justify-content-between mt-1">
                <span>Apertura:</span>
                <span class="fw-bold">${{ formatMontoCaja(resumenCaja?.montoApertura ?? cajaAbierta?.montoApertura ?? 0) }}</span>
              </div>
              <div class="d-flex justify-content-between text-success fw-bold">
                <span>Efectivo esperado en caja:</span>
                <span>${{ formatMontoCaja(resumenCaja?.efectivoEsperado ?? cajaAbierta?.montoApertura ?? 0) }}</span>
              </div>
            </div>
            <p class="small text-muted mb-3">Contá físicamente todo el dinero del turno:</p>
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-cash me-1 text-success"></i>Efectivo *</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreEfectivo" type="number" step="0.01" min="0" class="form-control" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-credit-card me-1 text-info"></i>Tarjeta</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreTarjeta" type="number" step="0.01" min="0" class="form-control" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-phone me-1" style="color:#009ee3"></i>MP / Transf.</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreMP" type="number" step="0.01" min="0" class="form-control" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-three-dots me-1"></i>Otros</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreOtros" type="number" step="0.01" min="0" class="form-control" />
                </div>
              </div>
            </div>
            <div class="mt-3">
              <label class="form-label small fw-semibold mb-1">Observaciones</label>
              <textarea v-model="formCierre.observaciones" class="form-control form-control-sm" rows="2" placeholder="Notas del cierre..."></textarea>
            </div>
          </div>
          <div class="p-3 border-top d-flex justify-content-end gap-2">
            <button class="btn btn-light btn-sm" @click="modalCierre = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" :disabled="guardandoCaja || formCierre.montoCierreEfectivo === null" @click="cerrarCaja">
              <span v-if="guardandoCaja" class="spinner-border spinner-border-sm me-1"></span>
              <i class="bi bi-lock me-1"></i>Cerrar Caja
            </button>
          </div>
        </div>
      </div>
    </teleport>
    <!-- Modal Resumen de Cierre -->
    <teleport to="body">
      <div v-if="modalResumenCierre" class="modal-backdrop-caja" @click.self="modalResumenCierre = false">
        <div class="modal-caja-content shadow-lg" style="max-width: 480px;">
          <div class="p-3 border-bottom text-center" style="background: #198754; color: white; border-radius: 12px 12px 0 0;">
            <i class="bi bi-check-circle-fill display-4 d-block mb-2"></i>
            <h5 class="mb-0 fw-bold">Caja cerrada</h5>
          </div>
          <div v-if="resumenCierreData" class="p-3">
            <div class="mb-3">
              <h6 class="fw-bold mb-2"><i class="bi bi-receipt me-2"></i>Resumen del turno</h6>
              <div class="d-flex justify-content-between py-1 border-bottom"><span>Ventas realizadas:</span><strong>{{ resumenCierreData.resumen?.cantidadVentas ?? 0 }}</strong></div>
              <div class="d-flex justify-content-between py-1 border-bottom"><span>Total facturado:</span><strong>${{ formatMontoCaja(resumenCierreData.caja?.ventasTotal ?? 0) }}</strong></div>
            </div>
            <div class="mb-3">
              <h6 class="fw-bold mb-2"><i class="bi bi-cash-stack me-2"></i>Desglose de ventas</h6>
              <div v-if="resumenCierreData.caja?.ventasEfectivo" class="d-flex justify-content-between py-1 text-success"><span><i class="bi bi-cash me-1"></i>Efectivo:</span><span>${{ formatMontoCaja(resumenCierreData.caja.ventasEfectivo) }}</span></div>
              <div v-if="resumenCierreData.caja?.ventasTarjeta" class="d-flex justify-content-between py-1 text-info"><span><i class="bi bi-credit-card me-1"></i>Tarjeta:</span><span>${{ formatMontoCaja(resumenCierreData.caja.ventasTarjeta) }}</span></div>
              <div v-if="resumenCierreData.caja?.ventasMP" class="d-flex justify-content-between py-1" style="color:#009ee3"><span><i class="bi bi-phone me-1"></i>MP / Transf.:</span><span>${{ formatMontoCaja(resumenCierreData.caja.ventasMP) }}</span></div>
            </div>
            <div class="mb-3">
              <h6 class="fw-bold mb-2"><i class="bi bi-calculator me-2"></i>Arqueo</h6>
              <div class="d-flex justify-content-between py-1 border-bottom"><span>Efectivo esperado:</span><strong>${{ formatMontoCaja(resumenCierreData.resumen?.efectivoEsperado ?? 0) }}</strong></div>
              <div class="d-flex justify-content-between py-1 border-bottom"><span>Efectivo contado:</span><strong>${{ formatMontoCaja(resumenCierreData.caja?.montoCierreEfectivo ?? 0) }}</strong></div>
              <div class="d-flex justify-content-between py-1 fw-bold" :class="resumenCierreData.resumen?.cuadra ? 'text-success' : 'text-danger'">
                <span>Diferencia:</span>
                <span>
                  <i :class="resumenCierreData.resumen?.cuadra ? 'bi bi-check-circle-fill' : 'bi bi-exclamation-triangle-fill'" class="me-1"></i>
                  ${{ formatMontoCaja(resumenCierreData.resumen?.diferencia ?? 0) }}
                </span>
              </div>
            </div>
          </div>
          <div class="p-3 border-top d-flex justify-content-center gap-2">
            <router-link to="/caja" class="btn btn-outline-primary btn-sm" @click="modalResumenCierre = false">
              <i class="bi bi-clock-history me-1"></i>Ver historial de cajas
            </router-link>
            <button class="btn btn-success btn-sm" @click="modalResumenCierre = false">
              <i class="bi bi-check me-1"></i>Aceptar
            </button>
          </div>
        </div>
      </div>
    </teleport>
    <!-- Modal Venta Rápida -->
    <teleport to="body">
      <div v-if="modalVentaRapida" class="vr-overlay">
        <div class="vr-modal">
          <!-- Header -->
          <div class="vr-header px-3 py-2 d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2">
              <button v-if="vrStep === 2 && !vrExitosa" @click="vrStep = 1; vrProductosResultados = []; vrBusquedaProducto = ''" class="btn btn-sm btn-outline-light py-0">
                <i class="bi bi-arrow-left"></i>
              </button>
              <div>
                <h6 class="mb-0 fw-bold"><i class="bi bi-upc-scan me-2"></i>Venta Rápida</h6>
                <small v-if="vrStep === 2 && vrCliente" style="opacity: 0.75;">{{ vrCliente.nombre }} {{ vrCliente.apellido || '' }}</small>
                <small v-else-if="vrStep === 2" style="opacity: 0.75;">Venta directa (sin cliente)</small>
              </div>
            </div>
            <button @click="cerrarVentaRapida" class="btn-close btn-close-white"></button>
          </div>

          <!-- ÉXITO -->
          <div v-if="vrExitosa" class="p-4 text-center">
            <i class="bi bi-check-circle-fill display-3 text-success"></i>
            <h5 class="fw-bold mt-3">¡Venta registrada!</h5>
            <p class="text-muted mb-1">Total: <strong>${{ formatMonto(vrExitosa.total) }}</strong></p>
            <span v-if="vrExitosa.tipoPago === 'cuenta_corriente'" class="badge bg-warning text-dark px-3 py-2">
              <i class="bi bi-clock-history me-1"></i>Anotado en cuenta corriente
            </span>
            <span v-else class="badge bg-success px-3 py-2">
              <i class="bi bi-cash-coin me-1"></i>Cobrado
            </span>
            <div class="d-flex gap-2 justify-content-center mt-4">
              <button @click="vrOtraVenta" class="btn btn-outline-primary">
                <i class="bi bi-plus-lg me-1"></i>Otra venta
              </button>
              <button @click="cerrarVentaRapida" class="btn btn-secondary">Cerrar</button>
            </div>
          </div>

          <!-- STEP 1: Buscar cliente (opcional) -->
          <div v-else-if="vrStep === 1" class="p-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <p class="text-muted small mb-0">Buscá el cliente o vendé sin cliente:</p>
            </div>
            <!-- Botón Sin cliente (destacado) -->
            <button @click="vrSinCliente" class="btn btn-outline-success w-100 mb-3 py-2 fw-bold">
              <i class="bi bi-cart-check me-2"></i>Vender sin cliente (venta directa)
            </button>
            <div class="text-center text-muted small mb-2">— o buscá un cliente —</div>
            <div class="input-group mb-3" style="box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 10px; overflow: hidden;">
              <span class="input-group-text bg-white border-0"><i class="bi bi-search text-muted"></i></span>
              <input
                v-model="vrBusquedaCliente"
                type="search"
                class="form-control border-0 form-control-lg"
                placeholder="Nombre, apellido o teléfono..."
                @input="onBuscarCliente"
                autocomplete="off"
              />
            </div>
            <div v-if="vrBuscandoCliente" class="text-center py-3">
              <div class="spinner-border spinner-border-sm text-muted"></div>
              <small class="ms-2 text-muted">Buscando...</small>
            </div>
            <div v-else-if="vrClientesResultados.length > 0" class="list-group" style="max-height: 55vh; overflow-y: auto;">
              <button
                v-for="c in vrClientesResultados"
                :key="c._id"
                @click="vrSeleccionarCliente(c)"
                class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
              >
                <div>
                  <strong>{{ c.nombre }} {{ c.apellido || '' }}</strong>
                  <small class="text-muted d-block">{{ c.telefono || 'Sin teléfono' }}</small>
                </div>
                <span v-if="c.totalDeuda > 0" class="badge bg-danger">${{ formatMonto(c.totalDeuda) }}</span>
              </button>
            </div>
            <div v-else-if="vrBusquedaCliente.length >= 2 && !vrBuscandoCliente" class="text-center py-4 text-muted">
              <i class="bi bi-person-slash display-4 d-block mb-2"></i>
              No se encontraron clientes
            </div>
            <div v-else class="text-center py-4 text-muted">
              <i class="bi bi-person-search display-4 d-block mb-2"></i>
              Escribí al menos 2 caracteres para buscar
            </div>
          </div>

          <!-- STEP 2: Productos + carrito -->
          <div v-else-if="vrStep === 2" class="p-3 vr-body">
            <!-- Buscador de productos + scanner -->
            <div class="input-group mb-2" style="box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 10px; overflow: hidden;">
              <span class="input-group-text bg-white border-0"><i class="bi bi-search text-muted"></i></span>
              <input
                v-model="vrBusquedaProducto"
                type="search"
                class="form-control border-0"
                placeholder="Buscá por nombre..."
                @input="onBuscarProducto"
                autocomplete="off"
              />
              <BarcodeScanner btn-text="Cámara" btn-class="btn-sm rounded-end border-0 border-start" :lookupFn="vrScannerLookupFn" @detected="onVRBarcodeDetected" />
            </div>

            <!-- Notificación de producto escaneado -->
            <div v-if="vrUltimoEscaneado" class="alert py-2 px-3 mb-2 d-flex justify-content-between align-items-center"
              :class="vrUltimoEscaneado.encontrado ? 'alert-success' : 'alert-warning'">
              <div>
                <i :class="vrUltimoEscaneado.encontrado ? 'bi bi-check-circle-fill text-success' : 'bi bi-exclamation-triangle-fill text-warning'" class="me-2"></i>
                <template v-if="vrUltimoEscaneado.encontrado">
                  <strong>{{ vrUltimoEscaneado.nombre }}</strong> — ${{ formatMonto(vrUltimoEscaneado.precio) }}
                  <span class="text-muted ms-1">(agregado al carrito)</span>
                </template>
                <template v-else>
                  Código <strong>{{ vrUltimoEscaneado.codigo }}</strong> no encontrado
                </template>
              </div>
              <button @click="vrUltimoEscaneado = null" class="btn-close btn-close-sm ms-2"></button>
            </div>

            <!-- Spinner búsqueda -->
            <div v-if="vrBuscandoProducto" class="text-center py-2">
              <div class="spinner-border spinner-border-sm text-muted"></div>
            </div>

            <!-- Resultados de búsqueda -->
            <div v-else-if="vrProductosResultados.length > 0" class="list-group list-group-flush mb-3 border rounded" style="max-height: 180px; overflow-y: auto;">
              <button
                v-for="p in vrProductosResultados"
                :key="p._id"
                @click="vrAgregarItem(p)"
                :disabled="p.stock <= 0 || vrYaAgregado(p._id)"
                class="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-2"
              >
                <div>
                  <strong>{{ p.nombre }}</strong>
                  <small class="text-muted d-block">{{ p.categoria?.nombre || '' }} · ${{ formatMonto(p.precio) }}</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span :class="p.stock <= 3 ? 'text-danger fw-bold' : 'text-muted'" style="font-size: 0.8rem;">Stock: {{ p.stock }}</span>
                  <i v-if="vrYaAgregado(p._id)" class="bi bi-check-circle-fill text-success"></i>
                  <i v-else-if="p.stock <= 0" class="bi bi-x-circle text-danger"></i>
                  <i v-else class="bi bi-plus-circle text-primary"></i>
                </div>
              </button>
            </div>

            <!-- Carrito vacío + sin búsqueda -->
            <div v-if="vrItems.length === 0 && vrProductosResultados.length === 0 && !vrBuscandoProducto" class="text-center py-3 text-muted">
              <i class="bi bi-upc-scan display-4 d-block mb-2 text-tenant"></i>
              <p class="mb-0">Escaneá un código de barras o escribí el nombre</p>
              <small>También podés agregar productos sin código de barras buscando por nombre</small>
            </div>

            <!-- Ítems del carrito -->
            <div v-if="vrItems.length > 0" class="mb-3">
              <h6 class="fw-bold mb-2 border-bottom pb-1">
                <i class="bi bi-bag-check me-1 text-success"></i>Carrito ({{ vrItems.length }})
              </h6>
              <div v-for="(item, idx) in vrItems" :key="item.productoId" class="d-flex align-items-center gap-2 mb-2 p-2 rounded border">
                <div class="flex-grow-1">
                  <strong class="d-block" style="font-size: 0.9rem;">{{ item.nombre }}</strong>
                  <small class="text-success">${{ formatMonto(item.precio) }} c/u</small>
                </div>
                <div class="d-flex align-items-center gap-1">
                  <button @click="vrCambiarCantidad(idx, -1)" class="btn btn-sm btn-outline-secondary px-2 py-0" :disabled="item.cantidad <= 1">
                    <i class="bi bi-dash"></i>
                  </button>
                  <span class="fw-bold px-2 fs-6">{{ item.cantidad }}</span>
                  <button @click="vrCambiarCantidad(idx, 1)" class="btn btn-sm btn-outline-secondary px-2 py-0" :disabled="item.cantidad >= item.stockDisponible">
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
                <strong class="text-success" style="min-width: 65px; text-align: right; font-size: 0.9rem;">${{ formatMonto(item.precio * item.cantidad) }}</strong>
                <button @click="vrItems.splice(idx, 1)" class="btn btn-sm btn-outline-danger px-2 py-0">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>

            <!-- Total + pago + confirmar -->
            <div v-if="vrItems.length > 0" class="border-top pt-3">
              <div class="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total</span>
                <span class="text-success">${{ formatMonto(vrTotal) }}</span>
              </div>
              <div class="row g-2 mb-3">
                <div :class="vrCliente ? 'col-6' : 'col-12'">
                  <div @click="vrTipoPago = 'efectivo'" :class="['rounded p-2 border-2 border text-center', vrTipoPago === 'efectivo' ? 'border-success bg-success bg-opacity-10' : 'border-light bg-light']" style="cursor: pointer;">
                    <i class="bi bi-cash-coin d-block mb-1" :class="vrTipoPago === 'efectivo' ? 'text-success' : 'text-muted'"></i>
                    <small class="fw-semibold" :class="vrTipoPago === 'efectivo' ? 'text-success' : 'text-muted'">Efectivo / Tarjeta</small>
                  </div>
                </div>
                <div v-if="vrCliente" class="col-6">
                  <div @click="vrTipoPago = 'cuenta_corriente'" :class="['rounded p-2 border-2 border text-center', vrTipoPago === 'cuenta_corriente' ? 'border-warning bg-warning bg-opacity-10' : 'border-light bg-light']" style="cursor: pointer;">
                    <i class="bi bi-clock-history d-block mb-1" :class="vrTipoPago === 'cuenta_corriente' ? 'text-warning' : 'text-muted'"></i>
                    <small class="fw-semibold" :class="vrTipoPago === 'cuenta_corriente' ? 'text-warning' : 'text-muted'">Cta. Corriente</small>
                  </div>
                </div>
              </div>
              <button @click="vrConfirmar" class="btn btn-lg w-100 fw-bold" :class="vrTipoPago === 'efectivo' ? 'btn-success' : 'btn-warning'" :disabled="vrCreando">
                <span v-if="vrCreando" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="bi bi-check2-circle me-2"></i>
                {{ vrTipoPago === 'efectivo' ? 'Confirmar Venta' : 'Anotar a Cta. Corriente' }}
              </button>
            </div>
          </div>

        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { obtenerEstadisticas, obtenerDolar, obtenerSugerencias } from '@/services/estadisticaService';
import { obtenerAlertasDashboard } from '@/services/alertaService';
import { obtenerCajaActiva, abrirCaja as abrirCajaApi, cerrarCaja as cerrarCajaApi, obtenerResumenParcial } from '@/services/cajaService';
import { buscarGlobal } from '@/services/productoService';
import { crearVenta } from '@/services/ventaService';
import { obtenerEmpleados } from '@/services/empleadoService';
import { registrarActividad } from '@/services/actividadService';
import { useTenant } from '@/composables/useTenant';
import { useTenantConfig } from '@/composables/useTenantConfig';
import { useAuth } from '@/composables/useAuth';
import BarcodeScanner from '@/components/BarcodeScanner.vue';

export default {
  name: 'InicioView',
  components: { BarcodeScanner },

  setup() {
    const tenant = useTenant();
    const auth = useAuth();
    const { label, moduloActivo } = useTenantConfig();
    const cargando = ref(true);
    const stats = ref({
      totalVentas: 0,
      montoVentas: 0,
      totalCobrado: 0,
      totalEgresos: 0,
      deudaTotal: 0,
      totalClientes: 0,
      totalProductos: 0,
    });
    const topDeudores = ref([]);
    const dolar = ref(null);
    const listaEmpleados = ref([]);
    const sugerencias = ref([]);
    const alertasDash = ref([]);
    const alertasVisibles = ref([]);

    const ganancia = computed(() => stats.value.totalCobrado - stats.value.totalEgresos);

    // ── Caja ──
    const cajaAbierta = ref(null);
    const resumenCaja = ref(null);
    const modalApertura = ref(false);
    const modalCierre = ref(false);
    const guardandoCaja = ref(false);
    const formApertura = ref({ montoApertura: null, cajero: '', observaciones: '' });
    const formCierre = ref({ montoCierreEfectivo: null, montoCierreTarjeta: 0, montoCierreMP: 0, montoCierreOtros: 0, observaciones: '' });
    const modalResumenCierre = ref(false);
    const resumenCierreData = ref(null);

    const horasAbierta = computed(() => {
      if (!cajaAbierta.value) return '0';
      return ((new Date() - new Date(cajaAbierta.value.fechaApertura)) / 3600000).toFixed(1);
    });

    const formatMontoCaja = (m) => Number(m || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const cargarCaja = async () => {
      try {
        const { caja } = await obtenerCajaActiva();
        cajaAbierta.value = caja;
        if (caja) {
          resumenCaja.value = await obtenerResumenParcial(caja.id);
        }
      } catch (e) {
        console.error('Error al cargar caja:', e);
      }
    };

    const abrirCaja = async () => {
      if (formApertura.value.montoApertura === null || formApertura.value.montoApertura < 0) return;
      guardandoCaja.value = true;
      try {
        const caja = await abrirCajaApi({
          montoApertura: formApertura.value.montoApertura,
          cajero: formApertura.value.cajero || null,
          observaciones: formApertura.value.observaciones || null,
        });
        cajaAbierta.value = caja;
        resumenCaja.value = await obtenerResumenParcial(caja.id);
        modalApertura.value = false;

        registrarActividad({
          accion: 'apertura_caja',
          detalle: `Se abrió caja (Inicio) con monto inicial $${formApertura.value.montoApertura}`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        formApertura.value = { montoApertura: null, cajero: '', observaciones: '' };
      } catch (err) {
        alert('Error: ' + (err.response?.data?.error || err.message));
      } finally {
        guardandoCaja.value = false;
      }
    };

    const prepararCierre = async () => {
      formCierre.value = { montoCierreEfectivo: null, montoCierreTarjeta: 0, montoCierreMP: 0, montoCierreOtros: 0, observaciones: '' };
      if (cajaAbierta.value) {
        try { resumenCaja.value = await obtenerResumenParcial(cajaAbierta.value.id); } catch (e) { /* silenciar */ }
      }
      modalCierre.value = true;
    };

    const cerrarCaja = async () => {
      if (formCierre.value.montoCierreEfectivo === null) return;
      guardandoCaja.value = true;
      try {
        const resultado = await cerrarCajaApi(cajaAbierta.value.id, {
          montoCierreEfectivo: formCierre.value.montoCierreEfectivo || 0,
          montoCierreTarjeta: formCierre.value.montoCierreTarjeta || 0,
          montoCierreMP: formCierre.value.montoCierreMP || 0,
          montoCierreCheques: 0,
          montoCierreOtros: formCierre.value.montoCierreOtros || 0,
          observaciones: formCierre.value.observaciones || null,
        });
        cajaAbierta.value = null;
        resumenCaja.value = null;
        modalCierre.value = false;
        
        registrarActividad({
          accion: 'cierre_caja',
          detalle: `Se cerró caja (Inicio). Efectivo contado: $${formCierre.value.montoCierreEfectivo}`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        // Mostrar resumen de cierre
        resumenCierreData.value = resultado;
        modalResumenCierre.value = true;
      } catch (err) {
        alert('Error: ' + (err.response?.data?.error || err.message));
      } finally {
        guardandoCaja.value = false;
      }
    };

    // ── Venta Rápida ──
    const modalVentaRapida = ref(false);
    const vrStep = ref(1);
    const vrCliente = ref(null);
    const vrBusquedaCliente = ref('');
    const vrClientesResultados = ref([]);
    const vrBuscandoCliente = ref(false);
    const vrBusquedaProducto = ref('');
    const vrProductosResultados = ref([]);
    const vrBuscandoProducto = ref(false);
    const vrItems = ref([]);
    const vrTipoPago = ref('efectivo');
    const vrCreando = ref(false);
    const vrExitosa = ref(null);
    const vrUltimoEscaneado = ref(null);
    const pendingScanProducts = {};
    let vrDebounceCliente = null;
    let vrDebounceProducto = null;

    const vrTotal = computed(() => vrItems.value.reduce((s, i) => s + i.precio * i.cantidad, 0));

    const vrScannerLookupFn = async (code) => {
      try {
        const { data } = await buscarGlobal(code);
        const productos = data.productos || [];
        if (productos.length > 0) {
          pendingScanProducts[code] = productos;
          const p = productos[0];
          return { nombre: p.nombre, stock: p.stock, precio: p.precio, count: productos.length };
        }
        return null;
      } catch {
        return null;
      }
    };

    const abrirVentaRapida = () => {
      vrStep.value = 1;
      vrCliente.value = null;
      vrBusquedaCliente.value = '';
      vrClientesResultados.value = [];
      vrBusquedaProducto.value = '';
      vrProductosResultados.value = [];
      vrItems.value = [];
      vrTipoPago.value = 'efectivo';
      vrExitosa.value = null;
      modalVentaRapida.value = true;
    };

    const cerrarVentaRapida = () => { modalVentaRapida.value = false; };

    const onBuscarCliente = () => {
      clearTimeout(vrDebounceCliente);
      if (vrBusquedaCliente.value.length < 2) { vrClientesResultados.value = []; return; }
      vrBuscandoCliente.value = true;
      vrDebounceCliente = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(vrBusquedaCliente.value);
          vrClientesResultados.value = data.clientes || [];
        } catch (e) {
          console.error('Error buscando cliente:', e);
        } finally {
          vrBuscandoCliente.value = false;
        }
      }, 300);
    };

    const vrSeleccionarCliente = (c) => {
      vrCliente.value = c;
      vrStep.value = 2;
      vrBusquedaProducto.value = '';
      vrProductosResultados.value = [];
    };

    const vrSinCliente = () => {
      vrCliente.value = null;
      vrTipoPago.value = 'efectivo';
      vrStep.value = 2;
      vrBusquedaProducto.value = '';
      vrProductosResultados.value = [];
    };

    const onBuscarProducto = () => {
      clearTimeout(vrDebounceProducto);
      if (vrBusquedaProducto.value.length < 2) { vrProductosResultados.value = []; return; }
      vrBuscandoProducto.value = true;
      vrDebounceProducto = setTimeout(async () => {
        try {
          const { data } = await buscarGlobal(vrBusquedaProducto.value);
          vrProductosResultados.value = data.productos || [];
        } catch (e) {
          console.error('Error buscando producto:', e);
        } finally {
          vrBuscandoProducto.value = false;
        }
      }, 300);
    };

    const onVRBarcodeDetected = async (code) => {
      vrUltimoEscaneado.value = null;
      const productos = pendingScanProducts[code] || [];
      delete pendingScanProducts[code];

      if (productos.length === 0) {
        // Fallback: buscar si no estaba cacheado
        try {
          const { data } = await buscarGlobal(code);
          productos.push(...(data.productos || []));
        } catch (e) {
          console.error('Error al escanear:', e);
        }
      }

      if (productos.length >= 1 && productos[0].stock > 0) {
        const p = productos[0];
        vrAgregarItem(p);
        vrUltimoEscaneado.value = { encontrado: true, nombre: p.nombre, precio: p.precio };
      } else if (productos.length === 0) {
        vrUltimoEscaneado.value = { encontrado: false, codigo: code };
      } else if (productos.length >= 1 && productos[0].stock <= 0) {
        vrUltimoEscaneado.value = { encontrado: false, codigo: code };
      }
    };

    const vrAgregarItem = (p) => {
      if (p.stock <= 0) return;
      const existing = vrItems.value.find(i => i.productoId === p._id);
      if (existing) {
        if (existing.cantidad < existing.stockDisponible) existing.cantidad++;
        vrProductosResultados.value = [];
        vrBusquedaProducto.value = '';
        return;
      }
      vrItems.value.push({ productoId: p._id, nombre: p.nombre, precio: p.precio, cantidad: 1, stockDisponible: p.stock });
      vrProductosResultados.value = [];
      vrBusquedaProducto.value = '';
    };

    const vrYaAgregado = (id) => vrItems.value.some(i => i.productoId === id);

    const vrCambiarCantidad = (idx, delta) => {
      const item = vrItems.value[idx];
      const n = item.cantidad + delta;
      if (n >= 1 && n <= item.stockDisponible) item.cantidad = n;
    };

    const vrConfirmar = async () => {
      if (vrItems.value.length === 0) return;
      vrCreando.value = true;
      try {
        const body = {
          cantidadCuotas: 1,
          tipoPago: vrTipoPago.value,
          items: vrItems.value.map(i => ({ productoId: i.productoId, cantidad: i.cantidad })),
        };
        if (vrCliente.value) body.clienteId = vrCliente.value._id;
        const { data } = await crearVenta(body);
        vrExitosa.value = data;

        registrarActividad({
          accion: 'venta_rapida',
          detalle: `Se registró venta rápida por $${formatMonto(vrTotal.value)}`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        // Refrescar resumen de caja
        if (cajaAbierta.value) {
          try { resumenCaja.value = await obtenerResumenParcial(cajaAbierta.value.id); } catch (e) { /* silenciar */ }
        }
      } catch (err) {
        alert('Error: ' + (err.response?.data?.error || err.message));
      } finally {
        vrCreando.value = false;
      }
    };

    const descartarToast = (id) => {
      alertasVisibles.value = alertasVisibles.value.filter((t) => t.id !== id);
    };

    const vrOtraVenta = () => {
      vrStep.value = 1;
      vrCliente.value = null;
      vrBusquedaCliente.value = '';
      vrClientesResultados.value = [];
      vrBusquedaProducto.value = '';
      vrProductosResultados.value = [];
      vrItems.value = [];
      vrTipoPago.value = 'efectivo';
      vrExitosa.value = null;
      vrUltimoEscaneado.value = null;
    };

    const fechaHoy = new Date().toLocaleDateString('es-AR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    const formatMonto = (v) => Number(v || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const cargarDatos = async () => {
      cargando.value = true;
      try {
        const [{ data }] = await Promise.all([
          obtenerEstadisticas(),
          cargarCaja(),
        ]);
        if (data.resumen) stats.value = data.resumen;
        topDeudores.value = data.topDeudores || [];
      } catch (e) {
        console.error('Error al cargar dashboard:', e);
      } finally {
        cargando.value = false;
      }
      // Cargar dólar, empleados y sugerencias en paralelo (no bloquea UI)
      try {
        const [dolarRes, emps, sugerRes] = await Promise.all([
          obtenerDolar().catch(() => null),
          obtenerEmpleados({ activos: true }).catch(() => []),
          obtenerSugerencias().catch(() => null),
        ]);
        if (dolarRes?.data) dolar.value = dolarRes.data;
        listaEmpleados.value = emps.empleados || emps || [];
        if (sugerRes?.data?.sugerencias) sugerencias.value = sugerRes.data.sugerencias;
      } catch (e) {
        console.error('Error al cargar datos secundarios:', e);
      }
      // Cargar alertas de dashboard (admin only)
      if (auth.esAdmin.value) {
        try {
          const alertRes = await obtenerAlertasDashboard();
          if (alertRes?.data?.alertas) {
            alertasDash.value = alertRes.data.alertas;
            // Mostrar las primeras 3 como toasts
            alertRes.data.alertas.slice(0, 3).forEach((a, i) => {
              const toastId = Date.now() + i;
              setTimeout(() => {
                alertasVisibles.value.push({ ...a, id: toastId });
                // Auto-dismiss after 6 seconds
                setTimeout(() => { descartarToast(toastId); }, 6000);
              }, i * 600);
            });
          }
        } catch (e) { /* silenciar */ }
      }
    };

    onMounted(cargarDatos);

    return {
      auth,
      cargando,
      stats,
      topDeudores,
      dolar,
      ganancia,
      formatMonto,
      fechaHoy,
      tenant,
      label,
      moduloActivo,
      listaEmpleados,
      // Caja
      cajaAbierta,
      resumenCaja,
      modalApertura,
      modalCierre,
      guardandoCaja,
      formApertura,
      formCierre,
      horasAbierta,
      formatMontoCaja,
      abrirCaja,
      prepararCierre,
      cerrarCaja,
      modalResumenCierre,
      resumenCierreData,
      // Venta Rápida
      modalVentaRapida,
      vrStep,
      vrCliente,
      vrBusquedaCliente,
      vrClientesResultados,
      vrBuscandoCliente,
      vrBusquedaProducto,
      vrProductosResultados,
      vrBuscandoProducto,
      vrItems,
      vrTipoPago,
      vrCreando,
      vrExitosa,
      vrUltimoEscaneado,
      vrTotal,
      abrirVentaRapida,
      cerrarVentaRapida,
      onBuscarCliente,
      vrSeleccionarCliente,
      vrSinCliente,
      onBuscarProducto,
      onVRBarcodeDetected,
      vrScannerLookupFn,
      vrAgregarItem,
      vrYaAgregado,
      vrCambiarCantidad,
      vrConfirmar,
      vrOtraVenta,
      sugerencias,
      alertasDash,
      alertasVisibles,
      descartarToast,
    };
  },
};
</script>

<style scoped>
.spin-anim {
  display: inline-block;
  animation: spin 1s linear infinite;
}
@keyframes spin { 100% { transform: rotate(360deg); } }

/* Dashboard stats */
.dash-stat {
  background: white;
  border-radius: 12px;
  padding: 0.65rem 0.5rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,.07);
  border: 1px solid #f0f0f0;
  transition: box-shadow 0.15s;
}
.dash-stat:hover {
  box-shadow: 0 4px 14px rgba(0,0,0,.10);
}
.dash-stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  display: block;
  line-height: 1.2;
  letter-spacing: -0.5px;
}
.dash-stat-label {
  font-size: 0.68rem;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-top: 2px;
  display: block;
}
/* Shortcuts grid */
.dash-shortcut {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: white;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 0.55rem 0.4rem;
  text-decoration: none;
  color: inherit;
  transition: all 0.15s;
  box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.dash-shortcut:hover {
  border-color: var(--primary-color);
  box-shadow: 0 2px 8px rgba(0,0,0,.1);
  transform: translateY(-1px);
}
.dash-shortcut i {
  font-size: 1.25rem;
}
.dash-shortcut small {
  font-size: 0.7rem;
  font-weight: 600;
  color: #555;
}
/* Modals */
.list-group-item-action:hover {
  background-color: #fff8e1;
}
.modal-backdrop-caja {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-caja-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 420px;
  overflow: hidden;
}
/* Venta Rápida */
.vr-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 10001;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.vr-modal {
  background: white;
  border-radius: 20px 20px 0 0;
  width: 100%;
  max-width: 640px;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
@media (min-width: 768px) {
  .vr-overlay {
    align-items: center;
  }
  .vr-modal {
    border-radius: 16px;
    max-height: 90vh;
  }
}
.vr-header {
  background: var(--primary-color);
  color: white;
  flex-shrink: 0;
}
.vr-body {
  overflow-y: auto;
  flex: 1;
}
/* Toast alerts */
.toast-container-dash {
  position: fixed;
  top: 70px;
  right: 12px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 380px;
  width: calc(100% - 24px);
}
.toast-dash {
  background: white;
  border-radius: 10px;
  padding: 10px 14px;
  cursor: pointer;
  border-left: 4px solid #6c757d;
  animation: toast-in 0.35s ease-out;
}
.toast-danger { border-left-color: #dc3545; }
.toast-warning { border-left-color: #ffc107; }
.toast-success { border-left-color: #198754; }
.toast-info { border-left-color: #0dcaf0; }
@keyframes toast-in {
  from { opacity: 0; transform: translateX(60px); }
  to   { opacity: 1; transform: translateX(0); }
}
.toast-slide-enter-active { animation: toast-in 0.35s ease-out; }
.toast-slide-leave-active { transition: all 0.25s ease-in; }
.toast-slide-leave-to { opacity: 0; transform: translateX(60px); }
</style>
