<template>
  <div class="cheques-view container mt-3 pb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant"><i class="bi bi-bank me-2"></i>Gestión de Cheques</h1>
        <small class="text-muted">Registro, seguimiento y control de cheques</small>
      </div>
      <button class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Nuevo Cheque
      </button>
    </div>

    <!-- ─── Alertas contextuales ────────────────────────── -->
    <div v-if="resumen && (resumen.vencidos > 0 || resumen.proximosVencer > 0 || resumen.rechazados > 0)" class="mb-3">
      <div v-if="resumen.vencidos > 0" class="alert alert-danger py-2 px-3 mb-2 d-flex align-items-center" role="alert">
        <i class="bi bi-exclamation-octagon-fill me-2"></i>
        <small><strong>{{ resumen.vencidos }} cheque{{ resumen.vencidos > 1 ? 's' : '' }} vencido{{ resumen.vencidos > 1 ? 's' : '' }}</strong> en cartera &mdash; requieren atención inmediata</small>
        <button class="btn btn-sm btn-outline-danger ms-auto py-0 px-2" @click="filtroEstado = 'cartera'; cargarCheques()">
          <small>Ver</small>
        </button>
      </div>
      <div v-if="resumen.proximosVencer > 0" class="alert alert-warning py-2 px-3 mb-2 d-flex align-items-center" role="alert">
        <i class="bi bi-clock-fill me-2"></i>
        <small><strong>{{ resumen.proximosVencer }} cheque{{ resumen.proximosVencer > 1 ? 's' : '' }}</strong> vence{{ resumen.proximosVencer > 1 ? 'n' : '' }} en los próximos 7 días</small>
      </div>
      <div v-if="resumen.rechazados > 0" class="alert alert-danger py-2 px-3 mb-2 d-flex align-items-center border-danger" role="alert" style="background: #fff5f5;">
        <i class="bi bi-x-octagon-fill me-2 text-danger"></i>
        <small><strong>{{ resumen.rechazados }} cheque{{ resumen.rechazados > 1 ? 's' : '' }} rechazado{{ resumen.rechazados > 1 ? 's' : '' }}</strong></small>
        <button class="btn btn-sm btn-outline-danger ms-auto py-0 px-2" @click="filtroEstado = 'rechazado'; cargarCheques()">
          <small>Ver</small>
        </button>
      </div>
    </div>

    <!-- ─── Dashboard Cards compactas ───────────────────── -->
    <div v-if="resumen" class="row g-2 mb-3">
      <div class="col-6 col-lg-2">
        <div class="stat-card" @click="filtroEstado = 'cartera'; cargarCheques()" role="button">
          <div class="stat-value" style="color: var(--primary-color)">{{ resumen.enCartera.cantidad }}</div>
          <div class="stat-label">En cartera</div>
          <div class="stat-amount">${{ formatMonto(resumen.enCartera.monto) }}</div>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <div class="stat-card" @click="filtroEstado = 'depositado'; cargarCheques()" role="button">
          <div class="stat-value text-info">{{ resumen.depositados.cantidad }}</div>
          <div class="stat-label">Depositados</div>
          <div class="stat-amount">${{ formatMonto(resumen.depositados.monto) }}</div>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <div class="stat-card" @click="filtroEstado = 'endosado'; cargarCheques()" role="button">
          <div class="stat-value text-secondary">{{ resumen.endosados.cantidad }}</div>
          <div class="stat-label">Endosados</div>
          <div class="stat-amount">${{ formatMonto(resumen.endosados.monto) }}</div>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <div class="stat-card" @click="filtroEstado = 'cobrado'; cargarCheques()" role="button">
          <div class="stat-value text-success">{{ resumen.cobrados.cantidad }}</div>
          <div class="stat-label">Cobrados</div>
          <div class="stat-amount text-success">${{ formatMonto(resumen.cobrados.monto) }}</div>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <div class="stat-card">
          <div class="stat-value text-warning">{{ resumen.proximosVencer }}</div>
          <div class="stat-label">Próx. vencer</div>
          <div class="stat-amount text-muted">7 días</div>
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <div class="stat-card" @click="filtroEstado = 'rechazado'; cargarCheques()" role="button">
          <div class="stat-value text-danger">{{ resumen.rechazados }}</div>
          <div class="stat-label">Rechazados</div>
          <div class="stat-amount text-danger">{{ resumen.vencidos }} vencidos</div>
        </div>
      </div>
    </div>

    <!-- ─── Filtros ─────────────────────────────────────── -->
    <div class="d-flex gap-2 mb-3 align-items-center flex-wrap">
      <select v-model="filtroEstado" class="form-select form-select-sm" style="width: auto; min-width: 150px;" @change="cargarCheques">
        <option value="">Todos los estados</option>
        <option value="cartera">En cartera</option>
        <option value="depositado">Depositados</option>
        <option value="endosado">Endosados</option>
        <option value="cobrado">Cobrados</option>
        <option value="rechazado">Rechazados</option>
        <option value="anulado">Anulados</option>
      </select>
      <select v-model="filtroTipo" class="form-select form-select-sm" style="width: auto; min-width: 140px;" @change="cargarCheques">
        <option value="">Todos los tipos</option>
        <option value="tercero">De terceros</option>
        <option value="propio">Propios</option>
      </select>
      <button v-if="filtroEstado || filtroTipo" class="btn btn-sm btn-outline-secondary" @click="filtroEstado = ''; filtroTipo = ''; cargarCheques()">
        <i class="bi bi-x-lg me-1"></i>Limpiar
      </button>
      <span class="badge bg-secondary ms-auto">{{ totalCheques }} resultado{{ totalCheques !== 1 ? 's' : '' }}</span>
    </div>

    <!-- ─── Ciclo de vida del cheque (leyenda) ──────────── -->
    <div class="card border-0 bg-light mb-3">
      <div class="card-body py-2 px-3">
        <div class="d-flex align-items-start gap-3 flex-wrap" style="font-size:0.78rem;">
          <div>
            <span class="fw-semibold text-muted d-block mb-1"><i class="bi bi-person-fill text-info me-1"></i>De tercero (recibido de cliente):</span>
            <span class="badge bg-primary bg-opacity-75">En Cartera</span>
            <i class="bi bi-arrow-right text-muted mx-1"></i>
            <span class="badge bg-outline border border-primary text-primary me-1">Depositar</span>→
            <span class="badge bg-success ms-1">Cobrado</span> /
            <span class="badge bg-danger ms-1">Rechazado</span>
            <span class="text-muted mx-1">|</span>
            <span class="badge bg-outline border border-success text-success">Cobrar directo</span>
            <span class="text-muted mx-1">|</span>
            <span class="badge bg-outline border border-info text-info">Endosar</span>
          </div>
          <div>
            <span class="fw-semibold text-muted d-block mb-1"><i class="bi bi-building text-secondary me-1"></i>Propio (emitido a proveedor):</span>
            <span class="badge bg-secondary bg-opacity-75">Emitido</span>
            <i class="bi bi-arrow-right text-muted mx-1"></i>
            <span class="badge bg-success">Debitado</span> (banco lo acreditó)
            <span class="text-muted mx-1">|</span>
            <span class="badge bg-danger">Anulado</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ─── Loading ─────────────────────────────────────── -->
    <div v-if="cargando" class="text-center py-4">
      <div class="spinner-border spinner-border-sm" style="color: var(--primary-color)"></div>
      <small class="text-muted ms-2">Cargando...</small>
    </div>

    <!-- ─── Lista vacía ─────────────────────────────────── -->
    <div v-else-if="cheques.length === 0" class="text-center py-4">
      <i class="bi bi-bank display-4 text-muted"></i>
      <p class="text-muted mt-2 mb-2">No hay cheques {{ filtroEstado ? 'con ese filtro' : 'registrados' }}</p>
      <button v-if="!filtroEstado && !filtroTipo" class="btn btn-tenant-primary btn-sm" @click="abrirModalNuevo">
        <i class="bi bi-plus-lg me-1"></i>Registrar primer cheque
      </button>
    </div>

    <!-- ─── Tabla de cheques ────────────────────────────── -->
    <div v-else class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0 table-sm">
          <thead>
            <tr class="table-light" style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.3px;">
              <th class="fw-semibold">Nro</th>
              <th class="fw-semibold">Tipo</th>
              <th class="fw-semibold">Banco</th>
              <th class="fw-semibold text-end">Monto</th>
              <th class="fw-semibold">Emisor / Cliente</th>
              <th class="fw-semibold">Vencimiento</th>
              <th class="fw-semibold">Estado</th>
              <th class="fw-semibold text-end">Acciones</th>
            </tr>
          </thead>
          <tbody style="font-size: 0.875rem;">
            <tr v-for="ch in cheques" :key="ch.id"
              :class="{ 'table-warning': esVencido(ch), 'table-danger': ch.estado === 'rechazado' }"
              style="cursor: pointer;" @click="verDetalle(ch)">
              <td class="fw-semibold">{{ ch.numero }}</td>
              <td>
                <span class="badge" :class="ch.tipo === 'tercero' ? 'bg-info bg-opacity-75' : 'bg-secondary bg-opacity-75'" style="font-size: 0.7rem;">
                  {{ ch.tipo === 'tercero' ? 'Tercero' : 'Propio' }}
                </span>
              </td>
              <td>{{ ch.banco }}</td>
              <td class="fw-bold text-end">${{ formatMonto(ch.monto) }}</td>
              <td>
                <span v-if="ch.cliente" class="text-truncate d-inline-block" style="max-width: 150px;">{{ ch.cliente.nombre }} {{ ch.cliente.apellido || '' }}</span>
                <span v-else-if="ch.emisor" class="text-truncate d-inline-block" style="max-width: 150px;">{{ ch.emisor }}</span>
                <span v-else class="text-muted">—</span>
              </td>
              <td>
                <span :class="{ 'text-danger fw-bold': esVencido(ch), 'text-warning': esProximoVencer(ch) }">
                  {{ formatFecha(ch.fechaVencimiento) }}
                </span>
                <i v-if="esVencido(ch)" class="bi bi-exclamation-triangle-fill text-danger ms-1" style="font-size: 0.7rem;"></i>
                <i v-else-if="esProximoVencer(ch)" class="bi bi-clock-fill text-warning ms-1" style="font-size: 0.7rem;"></i>
              </td>
              <td><span :class="'badge ' + estadoBadge(ch.estado)" style="font-size: 0.7rem;">{{ estadoTexto(ch.estado) }}</span></td>
              <td class="text-end" @click.stop>
                <div class="d-flex gap-1 justify-content-end flex-wrap">
                  <button class="btn btn-outline-secondary btn-sm py-1 px-2" @click="verDetalle(ch)" title="Ver detalle completo">
                    <i class="bi bi-eye me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Detalle</span>
                  </button>
                  <template v-if="ch.estado === 'cartera'">
                    <!-- Cheque de TERCERO: recibido de cliente → podemos depositar, endosar o cobrar directo -->
                    <template v-if="ch.tipo === 'tercero'">
                      <button class="btn btn-outline-primary btn-sm py-1 px-2" @click="abrirDepositar(ch)" title="Depositar en banco — el cheque pasa a 'Depositado'">
                        <i class="bi bi-building me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Depositar</span>
                      </button>
                      <button class="btn btn-outline-info btn-sm py-1 px-2" @click="abrirEndosar(ch)" title="Endosar a tercero — transferir el cheque a otro">
                        <i class="bi bi-arrow-left-right me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Endosar</span>
                      </button>
                      <button class="btn btn-outline-success btn-sm py-1 px-2" @click="confirmarCobrar(ch)" title="Cobrar directamente en efectivo (sin pasar por banco)">
                        <i class="bi bi-check-circle me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Cobrar</span>
                      </button>
                    </template>
                    <!-- Cheque PROPIO: emitido por nosotros a un proveedor → esperamos que se debite de nuestra cuenta -->
                    <template v-else>
                      <button class="btn btn-outline-success btn-sm py-1 px-2" @click="confirmarCobrar(ch)" title="El banco debitó el cheque de nuestra cuenta — marcar como debitado">
                        <i class="bi bi-bank me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Debitado</span>
                      </button>
                      <button class="btn btn-outline-danger btn-sm py-1 px-2" @click="abrirRechazar(ch)" title="Anular o rechazar el cheque propio">
                        <i class="bi bi-x-circle me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Anular</span>
                      </button>
                    </template>
                  </template>
                  <template v-if="ch.estado === 'depositado'">
                    <button class="btn btn-outline-success btn-sm py-1 px-2" @click="confirmarCobrar(ch)" title="Confirmar que el banco acreditó el depósito">
                      <i class="bi bi-check-circle me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Cobrado</span>
                    </button>
                    <button class="btn btn-outline-danger btn-sm py-1 px-2" @click="abrirRechazar(ch)" title="El banco rechazó el cheque — marcarlo como rechazado">
                      <i class="bi bi-x-circle me-1" style="font-size: 0.8rem;"></i><span class="d-none d-md-inline" style="font-size:0.78rem">Rechazado</span>
                    </button>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div v-if="totalPages > 1" class="card-footer bg-white d-flex justify-content-center py-2">
        <nav>
          <ul class="pagination pagination-sm mb-0">
            <li :class="['page-item', { disabled: currentPage <= 1 }]">
              <button class="page-link" @click="irPagina(currentPage - 1)">&laquo;</button>
            </li>
            <li v-for="p in paginasVisibles" :key="p" :class="['page-item', { active: p === currentPage }]">
              <button class="page-link" @click="irPagina(p)">{{ p }}</button>
            </li>
            <li :class="['page-item', { disabled: currentPage >= totalPages }]">
              <button class="page-link" @click="irPagina(currentPage + 1)">&raquo;</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- ═══ Modal: Nuevo / Editar Cheque ═══ -->
    <teleport to="body">
      <div v-if="modalNuevo" class="modal-backdrop-custom" @click.self="modalNuevo = false">
        <div class="modal-content-custom" style="max-width: 520px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-bank me-2"></i>{{ editandoId ? 'Editar' : 'Registrar' }} Cheque</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalNuevo = false"></button>
          </div>
          <div class="modal-body-custom">
            <div class="row g-2">
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Tipo</label>
                <select v-model="form.tipo" class="form-select form-select-sm">
                  <option value="tercero">De tercero</option>
                  <option value="propio">Propio</option>
                </select>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Número *</label>
                <input v-model="form.numero" type="text" class="form-control form-control-sm" placeholder="00000001" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Banco *</label>
                <input v-model="form.banco" type="text" class="form-control form-control-sm" placeholder="Banco Nación" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Sucursal</label>
                <input v-model="form.sucursal" type="text" class="form-control form-control-sm" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">Monto *</label>
                <div class="input-group input-group-sm">
                  <span class="input-group-text">$</span>
                  <input v-model.number="form.monto" type="number" step="0.01" class="form-control form-control-sm" />
                </div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">CUIT</label>
                <input v-model="form.cuit" type="text" class="form-control form-control-sm" placeholder="20-12345678-9" />
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold mb-1">Emisor</label>
                <input v-model="form.emisor" type="text" class="form-control form-control-sm" placeholder="Nombre del emisor" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">F. Emisión *</label>
                <input v-model="form.fechaEmision" type="date" class="form-control form-control-sm" />
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold mb-1">F. Vencimiento *</label>
                <input v-model="form.fechaVencimiento" type="date" class="form-control form-control-sm" />
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold mb-1">Cliente (opcional)</label>
                <select v-model="form.clienteId" class="form-select form-select-sm">
                  <option :value="null">— Sin cliente —</option>
                  <option v-for="c in clientes" :key="c.id" :value="c.id">{{ c.nombre }} {{ c.apellido || '' }}</option>
                </select>
              </div>
              <div class="col-12">
                <label class="form-label small fw-semibold mb-1">Observaciones</label>
                <textarea v-model="form.observaciones" class="form-control form-control-sm" rows="2"></textarea>
              </div>
            </div>
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalNuevo = false">Cancelar</button>
            <button class="btn btn-tenant-primary btn-sm" :disabled="guardando" @click="guardarCheque">
              <span v-if="guardando" class="spinner-border spinner-border-sm me-1"></span>
              {{ editandoId ? 'Guardar' : 'Registrar' }}
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Detalle ═══ -->
    <teleport to="body">
      <div v-if="modalDetalle" class="modal-backdrop-custom" @click.self="modalDetalle = false">
        <div class="modal-content-custom" style="max-width: 460px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-bank me-2"></i>Cheque #{{ chequeDetalle.numero }}</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalDetalle = false"></button>
          </div>
          <div class="modal-body-custom" v-if="chequeDetalle">
            <div class="row g-2" style="font-size: 0.875rem;">
              <div class="col-6">
                <small class="text-muted d-block">Tipo</small>
                <span class="fw-semibold">{{ chequeDetalle.tipo === 'tercero' ? 'De tercero' : 'Propio' }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Estado</small>
                <span :class="'badge ' + estadoBadge(chequeDetalle.estado)">{{ estadoTexto(chequeDetalle.estado) }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Banco</small>
                <span class="fw-semibold">{{ chequeDetalle.banco }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Sucursal</small>
                <span>{{ chequeDetalle.sucursal || '—' }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Monto</small>
                <span class="fw-bold" style="color: var(--primary-color); font-size: 1.1rem;">${{ formatMonto(chequeDetalle.monto) }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">CUIT</small>
                <span>{{ chequeDetalle.cuit || '—' }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">F. Emisión</small>
                <span>{{ formatFecha(chequeDetalle.fechaEmision) }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">F. Vencimiento</small>
                <span :class="{ 'text-danger fw-bold': esVencido(chequeDetalle) }">{{ formatFecha(chequeDetalle.fechaVencimiento) }}</span>
              </div>
              <div class="col-12">
                <small class="text-muted d-block">Emisor</small>
                <span>{{ chequeDetalle.emisor || '—' }}</span>
              </div>
              <div v-if="chequeDetalle.cliente" class="col-12">
                <small class="text-muted d-block">Cliente</small>
                <span>{{ chequeDetalle.cliente.nombre }} {{ chequeDetalle.cliente.apellido || '' }}</span>
              </div>
              <div v-if="chequeDetalle.depositadoEn" class="col-12">
                <small class="text-muted d-block">Depositado en</small>
                <span>{{ chequeDetalle.depositadoEn }}</span>
              </div>
              <div v-if="chequeDetalle.endosadoA" class="col-12">
                <small class="text-muted d-block">Endosado a</small>
                <span>{{ chequeDetalle.endosadoA }}</span>
              </div>
              <div v-if="chequeDetalle.motivo" class="col-12">
                <small class="text-muted d-block">Motivo</small>
                <span>{{ chequeDetalle.motivo }}</span>
              </div>
              <div v-if="chequeDetalle.observaciones" class="col-12">
                <small class="text-muted d-block">Observaciones</small>
                <span>{{ chequeDetalle.observaciones }}</span>
              </div>
              <div v-if="chequeDetalle.fechaCambioEstado" class="col-12">
                <small class="text-muted d-block">Último cambio de estado</small>
                <span>{{ formatFechaHora(chequeDetalle.fechaCambioEstado) }}</span>
              </div>
            </div>
          </div>
          <div class="modal-footer-custom">
            <button v-if="chequeDetalle.estado === 'cartera'" class="btn btn-outline-secondary btn-sm" @click="editarChequeFromDetail(chequeDetalle)">
              <i class="bi bi-pencil me-1"></i>Editar
            </button>
            <button v-if="chequeDetalle.estado === 'cartera'" class="btn btn-outline-danger btn-sm" @click="confirmarEliminar(chequeDetalle)">
              <i class="bi bi-trash me-1"></i>Eliminar
            </button>
            <button class="btn btn-light btn-sm" @click="modalDetalle = false">Cerrar</button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Depositar ═══ -->
    <teleport to="body">
      <div v-if="modalDepositar" class="modal-backdrop-custom" @click.self="modalDepositar = false">
        <div class="modal-content-custom" style="max-width: 380px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-building me-2"></i>Depositar Cheque</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalDepositar = false"></button>
          </div>
          <div class="modal-body-custom">
            <p class="small mb-2">Cheque <strong>#{{ chequeAccion?.numero }}</strong> por <strong>${{ formatMonto(chequeAccion?.monto) }}</strong></p>
            <label class="form-label small fw-semibold mb-1">Banco donde se deposita</label>
            <input v-model="depositadoEnInput" type="text" class="form-control form-control-sm" placeholder="Ej: Banco Galicia" />
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalDepositar = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" :disabled="accionando" @click="ejecutarDepositar">
              <span v-if="accionando" class="spinner-border spinner-border-sm me-1"></span>Depositar
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Endosar ═══ -->
    <teleport to="body">
      <div v-if="modalEndosar" class="modal-backdrop-custom" @click.self="modalEndosar = false">
        <div class="modal-content-custom" style="max-width: 380px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-arrow-left-right me-2"></i>Endosar Cheque</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalEndosar = false"></button>
          </div>
          <div class="modal-body-custom">
            <p class="small mb-2">Cheque <strong>#{{ chequeAccion?.numero }}</strong> por <strong>${{ formatMonto(chequeAccion?.monto) }}</strong></p>
            <div class="mb-2">
              <label class="form-label small fw-semibold mb-1">Endosado a *</label>
              <input v-model="endosadoAInput" type="text" class="form-control form-control-sm" placeholder="Beneficiario" />
            </div>
            <div>
              <label class="form-label small fw-semibold mb-1">Motivo</label>
              <input v-model="endosoMotivoInput" type="text" class="form-control form-control-sm" placeholder="Ej: Pago a proveedor" />
            </div>
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalEndosar = false">Cancelar</button>
            <button class="btn btn-info text-white btn-sm" :disabled="accionando || !endosadoAInput" @click="ejecutarEndosar">
              <span v-if="accionando" class="spinner-border spinner-border-sm me-1"></span>Endosar
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══ Modal: Rechazar ═══ -->
    <teleport to="body">
      <div v-if="modalRechazar" class="modal-backdrop-custom" @click.self="modalRechazar = false">
        <div class="modal-content-custom" style="max-width: 380px;">
          <div class="modal-header-custom">
            <h6 class="mb-0 fw-bold"><i class="bi bi-x-circle me-2"></i>Rechazar Cheque</h6>
            <button type="button" class="btn-close btn-close-sm" @click="modalRechazar = false"></button>
          </div>
          <div class="modal-body-custom">
            <p class="small mb-2">Cheque <strong>#{{ chequeAccion?.numero }}</strong> por <strong>${{ formatMonto(chequeAccion?.monto) }}</strong></p>
            <label class="form-label small fw-semibold mb-1">Motivo del rechazo</label>
            <input v-model="rechazoMotivoInput" type="text" class="form-control form-control-sm" placeholder="Ej: Sin fondos" />
          </div>
          <div class="modal-footer-custom">
            <button class="btn btn-light btn-sm" @click="modalRechazar = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" :disabled="accionando" @click="ejecutarRechazar">
              <span v-if="accionando" class="spinner-border spinner-border-sm me-1"></span>Rechazar
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  obtenerResumen,
  obtenerCheques,
  crearCheque,
  editarCheque as editarChequeApi,
  depositarCheque,
  endosarCheque,
  cobrarCheque,
  rechazarCheque,
  eliminarCheque
} from '@/services/chequeService';
import api from '@/services/api';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';

// ── Estado ──
const auth = useAuth();
const cargando = ref(true);
const guardando = ref(false);
const accionando = ref(false);
const cheques = ref([]);
const totalCheques = ref(0);
const totalPages = ref(1);
const currentPage = ref(1);
const resumen = ref(null);
const clientes = ref([]);

// Filtros
const filtroEstado = ref('');
const filtroTipo = ref('');

// Modales
const modalNuevo = ref(false);
const modalDetalle = ref(false);
const modalDepositar = ref(false);
const modalEndosar = ref(false);
const modalRechazar = ref(false);

const editandoId = ref(null);
const chequeDetalle = ref(null);
const chequeAccion = ref(null);

// Inputs de acción
const depositadoEnInput = ref('');
const endosadoAInput = ref('');
const endosoMotivoInput = ref('');
const rechazoMotivoInput = ref('');

// Form
const formVacio = () => ({
  tipo: 'tercero',
  numero: '',
  banco: '',
  sucursal: '',
  monto: null,
  cuit: '',
  emisor: '',
  fechaEmision: new Date().toISOString().slice(0, 10),
  fechaVencimiento: '',
  clienteId: null,
  observaciones: ''
});
const form = ref(formVacio());

// ── Computed ──
const paginasVisibles = computed(() => {
  const pages = [];
  const start = Math.max(1, currentPage.value - 2);
  const end = Math.min(totalPages.value, currentPage.value + 2);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// ── Métodos ──
async function cargarTodo() {
  cargando.value = true;
  try {
    const [res, cli] = await Promise.all([
      obtenerResumen(),
      api.get('/Clientes').then(r => r.data)
    ]);
    resumen.value = res;
    clientes.value = Array.isArray(cli) ? cli : (cli.clientes || []);
    await cargarCheques();
  } catch (err) {
    console.error('Error cargando cheques:', err);
  } finally {
    cargando.value = false;
  }
}

async function cargarCheques() {
  try {
    const params = { page: currentPage.value, limit: 50 };
    if (filtroEstado.value) params.estado = filtroEstado.value;
    if (filtroTipo.value) params.tipo = filtroTipo.value;

    const data = await obtenerCheques(params);
    cheques.value = data.cheques;
    totalCheques.value = data.total;
    totalPages.value = data.pages;
  } catch (err) {
    console.error('Error cargando lista de cheques:', err);
  }
}

function irPagina(p) {
  if (p < 1 || p > totalPages.value) return;
  currentPage.value = p;
  cargarCheques();
}

// ── Nuevo / Editar ──
function abrirModalNuevo() {
  editandoId.value = null;
  form.value = formVacio();
  modalNuevo.value = true;
}

function editarChequeFromDetail(ch) {
  editandoId.value = ch.id;
  form.value = {
    tipo: ch.tipo,
    numero: ch.numero,
    banco: ch.banco,
    sucursal: ch.sucursal || '',
    monto: ch.monto,
    cuit: ch.cuit || '',
    emisor: ch.emisor || '',
    fechaEmision: ch.fechaEmision?.slice(0, 10) || '',
    fechaVencimiento: ch.fechaVencimiento?.slice(0, 10) || '',
    clienteId: ch.clienteId,
    observaciones: ch.observaciones || ''
  };
  modalDetalle.value = false;
  modalNuevo.value = true;
}

async function guardarCheque() {
  if (!form.value.numero || !form.value.banco || !form.value.monto || !form.value.fechaEmision || !form.value.fechaVencimiento) {
    alert('Completá los campos obligatorios: Número, Banco, Monto, F. Emisión y F. Vencimiento');
    return;
  }
  guardando.value = true;
  try {
    if (editandoId.value) {
      await editarChequeApi(editandoId.value, form.value);
      registrarActividad({
        accion: 'cheque_editado',
        detalle: `Se editó el cheque #${form.value.numero} (${form.value.banco})`,
        usuario: auth.nombreUsuario.value,
        rol: auth.rol.value
      }).catch(e => console.error('[Actividad] Error:', e));
    } else {
      await crearCheque(form.value);
      registrarActividad({
        accion: 'cheque_creado',
        detalle: `Se creó el cheque #${form.value.numero} por $${formatMonto(form.value.monto)} (${form.value.banco})`,
        usuario: auth.nombreUsuario.value,
        rol: auth.rol.value
      }).catch(e => console.error('[Actividad] Error:', e));
    }
    modalNuevo.value = false;
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    guardando.value = false;
  }
}

// ── Acciones ──
function verDetalle(ch) {
  chequeDetalle.value = ch;
  modalDetalle.value = true;
}

function abrirDepositar(ch) {
  chequeAccion.value = ch;
  depositadoEnInput.value = '';
  modalDepositar.value = true;
}

async function ejecutarDepositar() {
  accionando.value = true;
  try {
    await depositarCheque(chequeAccion.value.id, depositadoEnInput.value);
    registrarActividad({
      accion: 'cheque_depositado',
      detalle: `Se depositó el cheque #${chequeAccion.value.numero} en: ${depositadoEnInput.value}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    modalDepositar.value = false;
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    accionando.value = false;
  }
}

function abrirEndosar(ch) {
  chequeAccion.value = ch;
  endosadoAInput.value = '';
  endosoMotivoInput.value = '';
  modalEndosar.value = true;
}

async function ejecutarEndosar() {
  accionando.value = true;
  try {
    await endosarCheque(chequeAccion.value.id, endosadoAInput.value, endosoMotivoInput.value);
    registrarActividad({
      accion: 'cheque_endosado',
      detalle: `Se endosó el cheque #${chequeAccion.value.numero} a: ${endosadoAInput.value}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    modalEndosar.value = false;
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    accionando.value = false;
  }
}

async function confirmarCobrar(ch) {
  if (!confirm(`¿Marcar cheque #${ch.numero} por $${formatMonto(ch.monto)} como COBRADO?`)) return;
  accionando.value = true;
  try {
    await cobrarCheque(ch.id);
    registrarActividad({
      accion: 'cheque_cobrado',
      detalle: `Se cobró el cheque #${ch.numero} por $${formatMonto(ch.monto)}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    accionando.value = false;
  }
}

function abrirRechazar(ch) {
  chequeAccion.value = ch;
  rechazoMotivoInput.value = '';
  modalRechazar.value = true;
}

async function ejecutarRechazar() {
  accionando.value = true;
  try {
    await rechazarCheque(chequeAccion.value.id, rechazoMotivoInput.value);
    registrarActividad({
      accion: 'cheque_rechazado',
      detalle: `Se rechazó el cheque #${chequeAccion.value.numero}. Motivo: ${rechazoMotivoInput.value}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    modalRechazar.value = false;
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  } finally {
    accionando.value = false;
  }
}

async function confirmarEliminar(ch) {
  if (!confirm(`¿Eliminar cheque #${ch.numero}? Esta acción no se puede deshacer.`)) return;
  try {
    await eliminarCheque(ch.id);
    registrarActividad({
      accion: 'cheque_eliminado',
      detalle: `Se eliminó el cheque #${ch.numero}`,
      usuario: auth.nombreUsuario.value,
      rol: auth.rol.value
    }).catch(e => console.error('[Actividad] Error:', e));
    modalDetalle.value = false;
    await recargar();
  } catch (err) {
    alert('Error: ' + (err.response?.data?.error || err.message));
  }
}

async function recargar() {
  const res = await obtenerResumen();
  resumen.value = res;
  await cargarCheques();
}

// ── Helpers ──
function formatMonto(m) {
  if (!m && m !== 0) return '0,00';
  return Number(m).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatFecha(f) {
  if (!f) return '—';
  return new Date(f).toLocaleDateString('es-AR');
}

function formatFechaHora(f) {
  if (!f) return '—';
  return new Date(f).toLocaleString('es-AR');
}

function esVencido(ch) {
  return ch.estado === 'cartera' && new Date(ch.fechaVencimiento) < new Date();
}

function esProximoVencer(ch) {
  if (ch.estado !== 'cartera') return false;
  const hoy = new Date();
  const vto = new Date(ch.fechaVencimiento);
  const en7dias = new Date();
  en7dias.setDate(en7dias.getDate() + 7);
  return vto >= hoy && vto <= en7dias;
}

function estadoBadge(estado) {
  const map = {
    cartera: 'bg-primary',
    depositado: 'bg-info',
    endosado: 'bg-secondary',
    cobrado: 'bg-success',
    rechazado: 'bg-danger',
    anulado: 'bg-dark'
  };
  return map[estado] || 'bg-secondary';
}

function estadoTexto(estado) {
  const map = {
    cartera: 'En cartera',
    depositado: 'Depositado',
    endosado: 'Endosado',
    cobrado: 'Cobrado',
    rechazado: 'Rechazado',
    anulado: 'Anulado'
  };
  return map[estado] || estado;
}

// ── Mount ──
onMounted(cargarTodo);
</script>

<style scoped>
.cheques-view {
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

/* Stat cards compactas */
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
  font-size: 1.3rem;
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

/* Alerts compactas */
.alert {
  border-radius: 6px;
  font-size: 0.85rem;
}
</style>
