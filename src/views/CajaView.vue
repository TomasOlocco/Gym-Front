<template>
  <div class="caja-view container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-cash-register me-2"></i>Caja</h1>
        <small class="text-muted">Apertura, cierre y control de caja diaria</small>
      </div>
      <div class="d-flex gap-2">
        <button v-if="!cajaAbierta" class="btn btn-tenant-primary btn-sm" @click="modalApertura = true">
          <i class="bi bi-unlock me-1"></i>Abrir Caja
        </button>
        <button v-if="cajaAbierta" class="btn btn-danger btn-sm" @click="prepararCierre">
          <i class="bi bi-lock me-1"></i>Cerrar Caja
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando...</small>
    </div>

    <template v-else>
      <!-- ═══ CAJA ABIERTA ═══ -->
      <div v-if="cajaAbierta">
        <!-- Estado header -->
        <div class="alert alert-success py-2 px-3 mb-3 d-flex align-items-center">
          <i class="bi bi-unlock-fill me-2"></i>
          <div>
            <strong>Caja abierta</strong>
            <small class="d-block text-muted">{{ formatFechaHora(cajaAbierta.fechaApertura) }} {{ cajaAbierta.cajero ? '— ' + cajaAbierta.cajero : '' }} · {{ horasAbierta }}h abierta</small>
          </div>
        </div>

        <!-- Resumen en vivo -->
        <div class="row g-2 mb-3">
          <div class="col-6 col-lg-2">
            <div class="stat-card">
              <div class="stat-value" style="color: var(--primary-color)">{{ resumenVivo?.cantidadVentas ?? 0 }}</div>
              <div class="stat-label">Ventas</div>
              <div class="stat-amount">${{ formatMonto(resumenVivo?.ventasTotal ?? 0) }}</div>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="stat-card">
              <div class="stat-value text-success">${{ formatMontoCorto(resumenVivo?.ventasEfectivo ?? 0) }}</div>
              <div class="stat-label">Efectivo</div>
              <div class="stat-amount text-muted">en ventas</div>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="stat-card">
              <div class="stat-value text-info">${{ formatMontoCorto(resumenVivo?.ventasTarjeta ?? 0) }}</div>
              <div class="stat-label">Tarjeta</div>
              <div class="stat-amount text-muted">vouchers</div>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="stat-card">
              <div class="stat-value" style="color: #009ee3">${{ formatMontoCorto(resumenVivo?.ventasMP ?? 0) }}</div>
              <div class="stat-label">MP / Transf.</div>
              <div class="stat-amount text-muted">digital</div>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="stat-card">
              <div class="stat-value text-secondary">${{ formatMontoCorto(resumenVivo?.ventasCuenta ?? 0) }}</div>
              <div class="stat-label">Cta. Cte.</div>
              <div class="stat-amount text-muted">fiado</div>
            </div>
          </div>
          <div class="col-6 col-lg-2">
            <div class="stat-card" style="border: 2px solid var(--primary-color);">
              <div class="stat-value fw-bold" style="color: var(--primary-color)">${{ formatMontoCorto(resumenVivo?.efectivoEsperado ?? cajaAbierta.montoApertura) }}</div>
              <div class="stat-label">Efectivo esperado</div>
              <div class="stat-amount text-muted">apertura + ventas</div>
            </div>
          </div>
        </div>

        <!-- Detalle textual -->
        <div class="card border-0 shadow-sm mb-3">
          <div class="card-body py-2 px-3" style="font-size: 0.875rem;">
            <div class="row">
              <div class="col-md-6">
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Fondo de caja (apertura)</span>
                  <span class="fw-semibold">${{ formatMonto(cajaAbierta.montoApertura) }}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">+ Ventas en efectivo</span>
                  <span class="fw-semibold text-success">+ ${{ formatMonto(resumenVivo?.ventasEfectivo ?? 0) }}</span>
                </div>
                <hr class="my-1">
                <div class="d-flex justify-content-between fw-bold">
                  <span>= Efectivo esperado en caja</span>
                  <span style="color: var(--primary-color)">${{ formatMonto(resumenVivo?.efectivoEsperado ?? cajaAbierta.montoApertura) }}</span>
                </div>
              </div>
              <div class="col-md-6">
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Ventas por tarjeta</span>
                  <span>${{ formatMonto(resumenVivo?.ventasTarjeta ?? 0) }}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Ventas MP / Transferencia</span>
                  <span>${{ formatMonto(resumenVivo?.ventasMP ?? 0) }}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Cuenta corriente (fiado)</span>
                  <span>${{ formatMonto(resumenVivo?.ventasCuenta ?? 0) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="cajaAbierta.observacionesApertura" class="alert alert-light py-2 px-3 mb-3" style="font-size: 0.85rem;">
          <i class="bi bi-chat-left-text me-1"></i> <strong>Nota de apertura:</strong> {{ cajaAbierta.observacionesApertura }}
        </div>
      </div>

      <!-- ═══ SIN CAJA ABIERTA ═══ -->
      <div v-else class="text-center py-5">
        <div class="mb-3">
          <i class="bi bi-cash-register display-3 text-muted"></i>
        </div>
        <h5 class="text-muted mb-2">No hay caja abierta</h5>
        <p class="text-muted small mb-3">Abrí la caja para registrar el fondo inicial y comenzar el control del turno.</p>
        <button class="btn btn-tenant-primary" @click="modalApertura = true">
          <i class="bi bi-unlock me-1"></i>Abrir Caja
        </button>
      </div>

      <!-- ═══ HISTORIAL ═══ -->
      <div class="mt-4">
        <h5 class="fw-bold mb-3"><i class="bi bi-clock-history me-2 text-muted"></i>Historial de Cajas</h5>

        <div v-if="historial.length === 0" class="text-center py-3">
          <p class="text-muted small mb-0">No hay registros de cajas cerradas aún.</p>
        </div>

        <div v-else class="card border-0 shadow-sm">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 table-sm">
              <thead>
                <tr class="table-light" style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.3px;">
                  <th class="fw-semibold">Fecha</th>
                  <th class="fw-semibold">Cajero</th>
                  <th class="fw-semibold text-end">Apertura</th>
                  <th class="fw-semibold text-end">Ventas</th>
                  <th class="fw-semibold text-end">Contado</th>
                  <th class="fw-semibold text-end">Diferencia</th>
                  <th class="fw-semibold text-center">Estado</th>
                  <th class="fw-semibold text-end">Acciones</th>
                </tr>
              </thead>
              <tbody style="font-size: 0.875rem;">
                <tr v-for="c in historial" :key="c.id" style="cursor: pointer;" @click="verDetalleCaja(c)">
                  <td>{{ formatFechaCorta(c.fechaApertura) }}</td>
                  <td>{{ c.cajero || '—' }}</td>
                  <td class="text-end">${{ formatMonto(c.montoApertura) }}</td>
                  <td class="text-end fw-semibold">${{ formatMonto(c.ventasTotal) }}</td>
                  <td class="text-end">
                    ${{ formatMonto((c.montoCierreEfectivo || 0) + (c.montoCierreTarjeta || 0) + (c.montoCierreMP || 0) + (c.montoCierreCheques || 0) + (c.montoCierreOtros || 0)) }}
                  </td>
                  <td class="text-end fw-bold" :class="diferenciaClass(c.diferencia)">
                    {{ c.diferencia > 0 ? '+' : '' }}${{ formatMonto(c.diferencia) }}
                  </td>
                  <td class="text-center">
                    <span class="badge" :class="cuadraBadge(c.diferencia)" style="font-size: 0.7rem;">
                      {{ cuadraTexto(c.diferencia) }}
                    </span>
                  </td>
                  <td class="text-end" @click.stop>
                    <button class="btn btn-outline-secondary btn-sm py-0 px-1" @click="verDetalleCaja(c)" title="Ver detalle">
                      <i class="bi bi-eye" style="font-size: 0.8rem;"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Paginación -->
          <div v-if="historialPages > 1" class="card-footer bg-white d-flex justify-content-center py-2">
            <nav>
              <ul class="pagination pagination-sm mb-0">
                <li :class="['page-item', { disabled: historialPage <= 1 }]">
                  <button class="page-link" @click="cargarHistorial(historialPage - 1)">&laquo;</button>
                </li>
                <li v-for="p in paginasVisibles" :key="p" :class="['page-item', { active: p === historialPage }]">
                  <button class="page-link" @click="cargarHistorial(p)">{{ p }}</button>
                </li>
                <li :class="['page-item', { disabled: historialPage >= historialPages }]">
                  <button class="page-link" @click="cargarHistorial(historialPage + 1)">&raquo;</button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </template>

    <!-- ═══ Modal: Apertura de Caja ═══ -->
    <teleport to="body">
      <div v-if="modalApertura" class="modal-backdrop-custom" @click.self="modalApertura = false">
        <div class="modal-content-custom" style="max-width: 420px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-unlock-fill me-2" style="color: var(--primary-color)"></i>Apertura de Caja</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalApertura = false"></button>
          </div>
          <div class="modal-body-custom">
            <p class="small text-muted mb-3">Contá físicamente el dinero disponible e ingresá el monto base para comenzar a operar.</p>
            <div class="mb-3">
              <label class="form-label small fw-semibold mb-1">Fondo de caja (efectivo inicial) *</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text">$</span>
                <input v-model.number="formApertura.montoApertura" type="number" step="0.01" min="0"
                  class="form-control form-control-sm" placeholder="0.00" autofocus />
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold mb-1">Cajero</label>
              <select v-model="formApertura.cajero" class="form-select form-select-sm">
                <option value="">— Sin asignar —</option>
                <option value="Administrador">Administrador</option>
                <option v-for="emp in listaEmpleados" :key="emp.id" :value="emp.nombre + ' ' + emp.apellido">
                  {{ emp.nombre }} {{ emp.apellido }}
                </option>
              </select>
            </div>
            <div>
              <label class="form-label small fw-semibold mb-1">Observaciones</label>
              <textarea v-model="formApertura.observaciones" class="form-control form-control-sm" rows="2" placeholder="Notas de apertura..."></textarea>
            </div>
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalApertura = false">Cancelar</button>
            <button class="btn btn-tenant-primary btn-sm" :disabled="guardando || formApertura.montoApertura === null" @click="abrirCaja">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              <i class="bi bi-unlock me-1"></i>Abrir Caja
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Cierre de Caja ═══ -->
    <teleport to="body">
      <div v-if="modalCierre" class="modal-backdrop-custom" @click.self="modalCierre = false">
        <div class="modal-content-custom" style="max-width: 560px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-lock-fill me-2 text-danger"></i>Cierre de Caja</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalCierre = false"></button>
          </div>
          <div class="modal-body-custom">
            <!-- Resumen del sistema -->
            <div class="alert alert-light py-2 px-3 mb-3" style="font-size: 0.85rem;">
              <div class="fw-semibold mb-1"><i class="bi bi-pc-display me-1"></i> Según el sistema:</div>
              <div class="d-flex justify-content-between">
                <span>Ventas del turno:</span>
                <span class="fw-bold">{{ resumenVivo?.cantidadVentas ?? 0 }} ventas — ${{ formatMonto(resumenVivo?.ventasTotal ?? 0) }}</span>
              </div>
              <div class="d-flex justify-content-between">
                <span>Efectivo esperado (apertura + ventas):</span>
                <span class="fw-bold text-success">${{ formatMonto(resumenVivo?.efectivoEsperado ?? cajaAbierta?.montoApertura ?? 0) }}</span>
              </div>
            </div>

            <p class="small text-muted mb-3">Contá físicamente todo el dinero, vouchers y comprobantes del turno:</p>

            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-cash me-1 text-success"></i>Efectivo contado *</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreEfectivo" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-credit-card me-1 text-info"></i>Vouchers tarjeta</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreTarjeta" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-phone me-1" style="color: #009ee3"></i>MercadoPago / Transf.</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreMP" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-bank me-1 text-secondary"></i>Cheques</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreCheques" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1"><i class="bi bi-three-dots me-1"></i>Otros</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="formCierre.montoCierreOtros" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Total contado</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input :value="totalContado.toFixed(2)" type="text" class="form-control form-control-sm fw-bold" readonly
                    :style="{ color: 'var(--primary-color)' }" />
                </div>
              </div>
            </div>

            <!-- Preview diferencia -->
            <div v-if="formCierre.montoCierreEfectivo !== null" class="mt-3 p-2 rounded text-center"
              :class="previewDiferenciaClass" style="font-size: 0.9rem;">
              <div v-if="Math.abs(previewDiferencia) < 0.01">
                <i class="bi bi-check-circle-fill text-success me-1"></i> <strong>¡Caja cuadrada!</strong>
              </div>
              <div v-else-if="previewDiferencia > 0">
                <i class="bi bi-arrow-up-circle-fill text-warning me-1"></i> <strong>Sobrante: +${{ formatMonto(previewDiferencia) }}</strong>
              </div>
              <div v-else>
                <i class="bi bi-arrow-down-circle-fill text-danger me-1"></i> <strong>Faltante: -${{ formatMonto(Math.abs(previewDiferencia)) }}</strong>
              </div>
            </div>

            <div class="mt-3">
              <label class="form-label small fw-semibold mb-1">Observaciones de cierre</label>
              <textarea v-model="formCierre.observaciones" class="form-control form-control-sm" rows="2" placeholder="Notas del cierre..."></textarea>
            </div>
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalCierre = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" :disabled="guardando || formCierre.montoCierreEfectivo === null" @click="ejecutarCierre">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              <i class="bi bi-lock me-1"></i>Cerrar Caja
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Detalle Caja Cerrada ═══ -->
    <teleport to="body">
      <div v-if="modalDetalle" class="modal-backdrop-custom" @click.self="modalDetalle = false">
        <div class="modal-content-custom" style="max-width: 520px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-receipt me-2"></i>Reporte de Caja — {{ formatFechaCorta(cajaDetalle?.fechaApertura) }}</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalDetalle = false"></button>
          </div>
          <div class="modal-body-custom" v-if="cajaDetalle" style="font-size: 0.875rem;">
            <!-- Info general -->
            <div class="row g-2 mb-3">
              <div class="col-6">
                <small class="text-muted d-block">Apertura</small>
                <span class="fw-semibold">{{ formatFechaHora(cajaDetalle.fechaApertura) }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Cierre</small>
                <span class="fw-semibold">{{ formatFechaHora(cajaDetalle.fechaCierre) }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Cajero</small>
                <span>{{ cajaDetalle.cajero || '—' }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Duración</small>
                <span>{{ calcDuracion(cajaDetalle.fechaApertura, cajaDetalle.fechaCierre) }}</span>
              </div>
            </div>

            <hr class="my-2">

            <!-- Apertura -->
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted">Fondo de apertura</span>
              <span class="fw-semibold">${{ formatMonto(cajaDetalle.montoApertura) }}</span>
            </div>

            <!-- Ventas por medio -->
            <div class="fw-semibold mt-2 mb-1">Ventas del turno ({{ cajaDetalle.cantidadVentas }} ventas)</div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Efectivo</span>
              <span>${{ formatMonto(cajaDetalle.ventasEfectivo) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Tarjeta</span>
              <span>${{ formatMonto(cajaDetalle.ventasTarjeta) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">MercadoPago / Transf.</span>
              <span>${{ formatMonto(cajaDetalle.ventasMP) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1 fw-semibold">
              <span class="ps-2">Total vendido</span>
              <span style="color: var(--primary-color)">${{ formatMonto(cajaDetalle.ventasTotal) }}</span>
            </div>

            <hr class="my-2">

            <!-- Cierre - contado -->
            <div class="fw-semibold mb-1">Arqueo (contado físicamente)</div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Efectivo</span>
              <span>${{ formatMonto(cajaDetalle.montoCierreEfectivo) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Tarjeta (vouchers)</span>
              <span>${{ formatMonto(cajaDetalle.montoCierreTarjeta) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">MercadoPago / Transf.</span>
              <span>${{ formatMonto(cajaDetalle.montoCierreMP) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Cheques</span>
              <span>${{ formatMonto(cajaDetalle.montoCierreCheques) }}</span>
            </div>
            <div v-if="cajaDetalle.montoCierreOtros > 0" class="d-flex justify-content-between mb-1">
              <span class="text-muted ps-2">Otros</span>
              <span>${{ formatMonto(cajaDetalle.montoCierreOtros) }}</span>
            </div>

            <hr class="my-2">

            <!-- Diferencia -->
            <div class="d-flex justify-content-between fw-bold" :class="diferenciaClass(cajaDetalle.diferencia)" style="font-size: 1rem;">
              <span>
                <span class="badge me-1" :class="cuadraBadge(cajaDetalle.diferencia)" style="font-size: 0.7rem;">{{ cuadraTexto(cajaDetalle.diferencia) }}</span>
                Diferencia
              </span>
              <span>{{ cajaDetalle.diferencia > 0 ? '+' : '' }}${{ formatMonto(cajaDetalle.diferencia) }}</span>
            </div>

            <div v-if="cajaDetalle.observacionesApertura" class="mt-3 p-2 bg-light rounded" style="font-size: 0.85rem;">
              <small class="text-muted d-block fw-semibold">Nota de apertura:</small>
              {{ cajaDetalle.observacionesApertura }}
            </div>
            <div v-if="cajaDetalle.observacionesCierre" class="mt-2 p-2 bg-light rounded" style="font-size: 0.85rem;">
              <small class="text-muted d-block fw-semibold">Nota de cierre:</small>
              {{ cajaDetalle.observacionesCierre }}
            </div>
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-outline-danger btn-sm" @click="confirmarEliminar(cajaDetalle)">
              <i class="bi bi-trash me-1"></i>Eliminar
            </button>
            <button class="btn btn-light btn-sm" @click="modalDetalle = false">Cerrar</button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  obtenerCajaActiva,
  abrirCaja as abrirCajaApi,
  cerrarCaja as cerrarCajaApi,
  obtenerResumenParcial,
  obtenerHistorial as obtenerHistorialApi,
  eliminarCaja
} from '@/services/cajaService';
import { obtenerEmpleados } from '@/services/empleadoService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';

// ── Estado ──
const auth = useAuth();
const cargando = ref(true);
const guardando = ref(false);
const cajaAbierta = ref(null);
const resumenVivo = ref(null);
const historial = ref([]);
const historialPages = ref(1);
const historialPage = ref(1);

// Modales
const modalApertura = ref(false);
const modalCierre = ref(false);

// Empleados
const listaEmpleados = ref([]);
const modalDetalle = ref(false);
const cajaDetalle = ref(null);

// Forms
const formApertura = ref({ montoApertura: null, cajero: '', observaciones: '' });
const formCierre = ref({
  montoCierreEfectivo: null,
  montoCierreTarjeta: 0,
  montoCierreMP: 0,
  montoCierreCheques: 0,
  montoCierreOtros: 0,
  observaciones: ''
});

// Polling
let pollingInterval = null;

// ── Computed ──
const totalContado = computed(() => {
  return (formCierre.value.montoCierreEfectivo || 0)
    + (formCierre.value.montoCierreTarjeta || 0)
    + (formCierre.value.montoCierreMP || 0)
    + (formCierre.value.montoCierreCheques || 0)
    + (formCierre.value.montoCierreOtros || 0);
});

const previewDiferencia = computed(() => {
  if (!resumenVivo.value) return 0;
  const esperado = (resumenVivo.value.efectivoEsperado || 0) + (resumenVivo.value.ventasTarjeta || 0) + (resumenVivo.value.ventasMP || 0);
  return totalContado.value - esperado;
});

const previewDiferenciaClass = computed(() => {
  if (Math.abs(previewDiferencia.value) < 0.01) return 'bg-success bg-opacity-10';
  if (previewDiferencia.value > 0) return 'bg-warning bg-opacity-10';
  return 'bg-danger bg-opacity-10';
});

const horasAbierta = computed(() => {
  if (!cajaAbierta.value) return '0';
  return ((new Date() - new Date(cajaAbierta.value.fechaApertura)) / 3600000).toFixed(1);
});

const paginasVisibles = computed(() => {
  const pages = [];
  const start = Math.max(1, historialPage.value - 2);
  const end = Math.min(historialPages.value, historialPage.value + 2);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// ── Métodos ──
async function cargarTodo() {
  cargando.value = true;
  try {
    const { caja } = await obtenerCajaActiva();
    cajaAbierta.value = caja;

    if (caja) {
      resumenVivo.value = await obtenerResumenParcial(caja.id);
    }

    await cargarHistorial(1);
  } catch (err) {
    console.error('Error cargando caja:', err);
  } finally {
    cargando.value = false;
  }
}

async function cargarHistorial(page) {
  try {
    historialPage.value = page;
    const data = await obtenerHistorialApi({ page, limit: 10 });
    historial.value = data.cajas;
    historialPages.value = data.pages;
  } catch (err) {
    console.error('Error cargando historial:', err);
  }
}

async function refreshResumen() {
  if (!cajaAbierta.value) return;
  try {
    resumenVivo.value = await obtenerResumenParcial(cajaAbierta.value.id);
  } catch { /* silenciar */ }
}

// ── Apertura ──
async function abrirCaja() {
  if (formApertura.value.montoApertura === null || formApertura.value.montoApertura < 0) {
    alert('Ingresá un monto de apertura válido');
    return;
  }
  guardando.value = true;
  try {
    const caja = await abrirCajaApi({
      montoApertura: formApertura.value.montoApertura,
      cajero: formApertura.value.cajero || null,
      observaciones: formApertura.value.observaciones || null
    });
    cajaAbierta.value = caja;
    resumenVivo.value = await obtenerResumenParcial(caja.id);
    modalApertura.value = false;

    registrarActividad({
      accion: 'apertura_caja',
      detalle: `Se abrió caja con un monto inicial de $${formApertura.value.montoApertura}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));

    formApertura.value = { montoApertura: null, cajero: '', observaciones: '' };
    iniciarPolling();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    guardando.value = false;
  }
}

// ── Cierre ──
function prepararCierre() {
  formCierre.value = {
    montoCierreEfectivo: null,
    montoCierreTarjeta: 0,
    montoCierreMP: 0,
    montoCierreCheques: 0,
    montoCierreOtros: 0,
    observaciones: ''
  };
  modalCierre.value = true;
}

async function ejecutarCierre() {
  if (formCierre.value.montoCierreEfectivo === null) {
    alert('Ingresá al menos el efectivo contado');
    return;
  }
  guardando.value = true;
  try {
    const cajaCerrada = await cerrarCajaApi(cajaAbierta.value.id, {
      montoCierreEfectivo: formCierre.value.montoCierreEfectivo || 0,
      montoCierreTarjeta: formCierre.value.montoCierreTarjeta || 0,
      montoCierreMP: formCierre.value.montoCierreMP || 0,
      montoCierreCheques: formCierre.value.montoCierreCheques || 0,
      montoCierreOtros: formCierre.value.montoCierreOtros || 0,
      observaciones: formCierre.value.observaciones || null
    });
    cajaAbierta.value = null;
    resumenVivo.value = null;
    detenerPolling();
    modalCierre.value = false;

    registrarActividad({
      accion: 'cierre_caja',
      detalle: `Se cerró caja. Efectivo contado: $${formCierre.value.montoCierreEfectivo}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));

    await cargarHistorial(1);
    // Abrir automáticamente el detalle/resumen de la caja recién cerrada
    if (cajaCerrada?.caja) {
      cajaDetalle.value = cajaCerrada.caja;
      modalDetalle.value = true;
    } else if (historial.value.length > 0) {
      cajaDetalle.value = historial.value[0];
      modalDetalle.value = true;
    }
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    guardando.value = false;
  }
}

// ── Detalle ──
function verDetalleCaja(c) {
  cajaDetalle.value = c;
  modalDetalle.value = true;
}

async function confirmarEliminar(c) {
  if (!confirm(`¿Eliminar el registro de caja del ${formatFechaCorta(c.fechaApertura)}?`)) return;
  try {
    await eliminarCaja(c.id);
    modalDetalle.value = false;
    await cargarHistorial(historialPage.value);
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  }
}

// ── Polling ──
function iniciarPolling() {
  detenerPolling();
  pollingInterval = setInterval(refreshResumen, 30000);
}

function detenerPolling() {
  if (pollingInterval) { clearInterval(pollingInterval); pollingInterval = null; }
}

// ── Helpers ──
function formatMonto(m) {
  if (!m && m !== 0) return '0,00';
  return Number(m).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatMontoCorto(m) {
  if (!m && m !== 0) return '0';
  const n = Number(m);
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

function formatFechaHora(f) {
  if (!f) return '—';
  return new Date(f).toLocaleString('es-AR');
}

function formatFechaCorta(f) {
  if (!f) return '—';
  return new Date(f).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

function calcDuracion(desde, hasta) {
  if (!desde || !hasta) return '—';
  const ms = new Date(hasta) - new Date(desde);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function diferenciaClass(d) {
  if (!d && d !== 0) return '';
  if (Math.abs(d) < 0.01) return 'text-success';
  return d > 0 ? 'text-warning' : 'text-danger';
}

function cuadraBadge(d) {
  if (!d && d !== 0) return 'bg-secondary';
  if (Math.abs(d) < 0.01) return 'bg-success';
  return d > 0 ? 'bg-warning text-dark' : 'bg-danger';
}

function cuadraTexto(d) {
  if (!d && d !== 0) return '—';
  if (Math.abs(d) < 0.01) return 'Cuadra';
  return d > 0 ? 'Sobrante' : 'Faltante';
}

// ── Lifecycle ──
onMounted(async () => {
  const [, empleados] = await Promise.allSettled([
    cargarTodo(),
    obtenerEmpleados({ activos: true }),
  ]);
  if (empleados.status === 'fulfilled') {
    listaEmpleados.value = empleados.value?.data?.empleados || [];
  }
  if (cajaAbierta.value) iniciarPolling();
});

onUnmounted(detenerPolling);
</script>

<style scoped>
.caja-view {
  max-width: 1200px;
}

.btn-tenant-primary {
  background-color: var(--primary-color);
  color: var(--primary-contrast);
  border: none;
}
.btn-tenant-primary:hover {
  background-color: var(--primary-dark);
  color: var(--primary-contrast);
}

/* Stat cards */
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 10px 12px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  border: 1px solid #f0f0f0;
  transition: box-shadow 0.15s, transform 0.15s;
}
.stat-card:hover {
  box-shadow: 0 3px 12px rgba(0,0,0,0.1);
  transform: translateY(-1px);
}
.stat-value {
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.2;
}
.stat-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  color: #888;
  font-weight: 600;
}
.stat-amount {
  font-size: 0.75rem;
  font-weight: 600;
}

/* Modals */
.modal-backdrop-custom {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1060;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
  backdrop-filter: blur(2px);
}
.modal-content-custom {
  background: #fff;
  border-radius: 10px;
  width: 100%;
  max-height: 85vh;
  display: flex; flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}
.modal-header-custom {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eee;
  display: flex; align-items: center; justify-content: space-between;
}
.modal-body-custom {
  padding: 1rem;
  overflow-y: auto;
  flex: 1;
}
.modal-footer-custom {
  padding: 0.5rem 1rem;
  border-top: 1px solid #eee;
  display: flex; gap: 0.5rem; justify-content: flex-end;
}
</style>
