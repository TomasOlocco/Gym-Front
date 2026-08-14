<template>
  <div class="container mt-4 pb-5">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-2">
      <div>
        <h1 class="fw-bold mb-1 text-tenant">
          <i class="bi bi-receipt-cutoff me-2"></i>Facturación
        </h1>
        <p class="text-muted mb-0">
          <template v-if="config.configurado">
            <span class="badge bg-success me-1"><i class="bi bi-check-circle me-1"></i>ARCA conectado</span>
            {{ config.razonSocial }} — CUIT {{ config.cuit }}
          </template>
          <template v-else>
            <span class="badge bg-warning text-dark me-1"><i class="bi bi-exclamation-triangle me-1"></i>Sin conexión ARCA</span>
            Las facturas se guardan como borrador local
          </template>
        </p>
      </div>
      <button @click="abrirNuevaFactura" class="btn btn-lg shadow-sm btn-tenant">
        <i class="bi bi-plus-lg me-2"></i>Nueva Factura
      </button>
    </div>

    <!-- Gate: ARCA no configurado — reemplaza todo el contenido -->
    <div v-if="!config.configurado" class="text-center py-5 px-3">
      <div class="display-1 mb-4" style="font-size: 5rem;">🔒</div>
      <h3 class="fw-bold mb-2">Facturación electrónica no activada</h3>
      <p class="text-muted mb-4" style="max-width: 460px; margin: 0 auto 1.5rem;">
        Para emitir facturas electrónicas a ARCA (ex AFIP) tenés que completar la configuración primero. Es un proceso de 3 pasos.
      </p>
      <div class="card border-0 shadow-sm mx-auto mb-4" style="max-width: 480px; text-align: left;">
        <div class="card-body px-4 py-3">
          <h6 class="fw-bold mb-3 text-muted text-uppercase" style="font-size: 0.78rem; letter-spacing: 0.5px;">Pasos para activar</h6>
          <div class="d-flex gap-3 align-items-start mb-3">
            <span class="badge rounded-pill bg-primary" style="min-width: 26px; height: 26px; line-height: 18px;">1</span>
            <div>
              <div class="fw-semibold">Cargá tu CUIT y razón social</div>
              <small class="text-muted">Los datos deben coincidir exactamente con los de AFIP</small>
            </div>
          </div>
          <div class="d-flex gap-3 align-items-start mb-3">
            <span class="badge rounded-pill bg-primary" style="min-width: 26px; height: 26px; line-height: 18px;">2</span>
            <div>
              <div class="fw-semibold">Subí el certificado digital</div>
              <small class="text-muted">Lo generás desde el portal web de AFIP (clave fiscal nivel 3)</small>
            </div>
          </div>
          <div class="d-flex gap-3 align-items-start">
            <span class="badge rounded-pill bg-primary" style="min-width: 26px; height: 26px; line-height: 18px;">3</span>
            <div>
              <div class="fw-semibold">Configurá tu punto de venta</div>
              <small class="text-muted">Debe estar habilitado en ARCA como "punto de venta web services"</small>
            </div>
          </div>
        </div>
      </div>
      <router-link to="/configuracion" class="btn btn-lg btn-primary shadow-sm">
        <i class="bi bi-gear me-2"></i>Ir a Configuración de ARCA
      </router-link>
    </div>

    <template v-else>
    <div class="d-flex gap-2 flex-wrap mb-3">
      <button
        v-for="f in filtrosEstado"
        :key="f.value"
        :class="filtroEstado === f.value ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
        @click="filtroEstado = f.value; page = 1; seleccionados = []; cargarFacturas()"
      >
        <i :class="f.icon" class="me-1"></i>{{ f.label }}
        <span v-if="f.value === ''" class="badge bg-secondary ms-1">{{ totalFacturas }}</span>
      </button>
    </div>

    <!-- Barra de selección múltiple (solo en borradores) -->
    <div v-if="filtroEstado === 'borrador' && facturas.length > 0 && config.configurado" class="card border-0 bg-light mb-3">
      <div class="card-body py-2 px-3 d-flex align-items-center gap-3 flex-wrap">
        <div class="form-check mb-0">
          <input class="form-check-input" type="checkbox" id="selTodos"
            :checked="seleccionados.length === facturas.length && facturas.length > 0"
            @change="toggleSelTodos"
          />
          <label class="form-check-label" for="selTodos">Seleccionar todos</label>
        </div>
        <span class="text-muted small">{{ seleccionados.length }} seleccionados</span>
        <button
          v-if="seleccionados.length > 0"
          class="btn btn-sm btn-success"
          :disabled="emitiendoLote"
          @click="emitirLoteHandler"
        >
          <span v-if="emitiendoLote" class="spinner-border spinner-border-sm me-1"></span>
          <i v-else class="bi bi-shield-check me-1"></i>
          Emitir {{ seleccionados.length }} seleccionada{{ seleccionados.length > 1 ? 's' : '' }}
        </button>
        <div v-if="resultadoLote" class="ms-auto d-flex gap-2">
          <span class="badge bg-success">{{ resultadoLote.exitosos }} ok</span>
          <span v-if="resultadoLote.fallidos > 0" class="badge bg-danger">{{ resultadoLote.fallidos }} fallidas</span>
          <button class="btn btn-sm btn-link text-muted p-0" @click="resultadoLote = null">✕</button>
        </div>
      </div>
    </div>

    <!-- Spinner -->
    <div v-if="cargando" class="text-center py-5">
      <div class="spinner-border spinner-tenant"></div>
      <p class="text-muted mt-2">Cargando facturas...</p>
    </div>

    <!-- Sin facturas -->
    <div v-else-if="facturas.length === 0" class="text-center py-5">
      <i class="bi bi-receipt display-1 text-muted d-block mb-3"></i>
      <h5 class="text-muted">No hay facturas {{ filtroEstado ? filtroEstado + 's' : '' }}</h5>
      <p class="text-muted">Creá tu primera factura para comenzar</p>
      <button @click="abrirNuevaFactura" class="btn btn-outline-primary btn-lg mt-2">
        <i class="bi bi-plus-lg me-2"></i>Nueva Factura
      </button>
    </div>

    <!-- Lista de facturas -->
    <div v-else class="d-flex flex-column gap-3">
      <div
        v-for="factura in facturas"
        :key="factura._id"
        class="card border-0 shadow-sm"
        :class="seleccionados.includes(factura._id) ? 'border border-primary' : ''"
        style="cursor: pointer;"
        @click="filtroEstado === 'borrador' && config.configurado ? toggleSeleccion(factura._id) : verDetalle(factura)"
      >
        <div class="card-body py-3 px-4">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-start gap-2">
            <!-- Checkbox selección (solo borradores cuando ARCA configurado) -->
            <div v-if="filtroEstado === 'borrador' && config.configurado" class="me-2 d-flex align-items-center" @click.stop>
              <input class="form-check-input mt-0" type="checkbox"
                :checked="seleccionados.includes(factura._id)"
                @change="toggleSeleccion(factura._id)"
              />
            </div>
            <!-- Izquierda: tipo + número + receptor -->
            <div class="d-flex align-items-center gap-3">
              <div
                class="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                :class="factura.estado === 'autorizada' ? 'bg-success' : factura.estado === 'rechazada' ? 'bg-danger' : 'bg-secondary'"
                style="width: 42px; height: 42px; min-width: 42px; font-size: 0.8rem;"
              >
                {{ letraComprobante(factura.tipoComprobante) }}
              </div>
              <div>
                <div class="fw-bold">
                  {{ factura.tipoNombre }}
                  <span class="text-muted fw-normal">
                    {{ String(factura.puntoVenta).padStart(5, '0') }}-{{ String(factura.numeroComprobante).padStart(8, '0') }}
                  </span>
                </div>
                <small class="text-muted">
                  {{ factura.razonSocialReceptor || 'Consumidor Final' }}
                  <span v-if="factura.nroDocReceptor && factura.nroDocReceptor !== '0'">
                    — {{ factura.nroDocReceptor }}
                  </span>
                </small>
                <div>
                  <small class="text-muted">{{ formatFecha(factura.fecha) }}</small>
                </div>
              </div>
            </div>

            <!-- Derecha: total + estado + CAE -->
            <div class="text-md-end d-flex flex-column align-items-start align-items-md-end gap-1">
              <span class="fw-bold fs-5 text-tenant">${{ formatMonto(factura.importeTotal) }}</span>
              <span
                class="badge"
                :class="{
                  'bg-success': factura.estado === 'autorizada',
                  'bg-danger': factura.estado === 'rechazada',
                  'bg-secondary': factura.estado === 'borrador',
                }"
              >
                <i class="bi me-1" :class="{
                  'bi-check-circle': factura.estado === 'autorizada',
                  'bi-x-circle': factura.estado === 'rechazada',
                  'bi-pencil': factura.estado === 'borrador',
                }"></i>
                {{ factura.estado.charAt(0).toUpperCase() + factura.estado.slice(1) }}
              </span>
              <small v-if="factura.cae" class="text-success">
                <i class="bi bi-shield-check me-1"></i>CAE: {{ factura.cae }}
              </small>
              <!-- Botón ver detalle en modo batch -->
              <button
                v-if="filtroEstado === 'borrador' && config.configurado"
                class="btn btn-sm btn-outline-secondary mt-1"
                style="font-size: 0.75rem;"
                @click.stop="verDetalle(factura)"
              >
                <i class="bi bi-eye me-1"></i>Ver
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div v-if="totalPages > 1" class="d-flex justify-content-center gap-2 mt-3">
        <button class="btn btn-sm btn-outline-secondary" :disabled="page <= 1" @click="page--; cargarFacturas()">
          <i class="bi bi-chevron-left"></i>
        </button>
        <span class="align-self-center text-muted">{{ page }} / {{ totalPages }}</span>
        <button class="btn btn-sm btn-outline-secondary" :disabled="page >= totalPages" @click="page++; cargarFacturas()">
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Nueva Factura -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="mostrarModal" class="modal-overlay" @click.self="cerrarModal">
        <div class="modal-factura shadow-lg">
          <!-- Header -->
          <div class="modal-header-custom bg-tenant text-white px-4 py-3">
            <h5 class="mb-0 fw-bold">
              <i class="bi bi-receipt-cutoff me-2"></i>
              {{ pasoActual === 4 ? 'Factura creada' : 'Nueva Factura' }}
            </h5>
            <button @click="cerrarModal" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <!-- Progress steps -->
          <div v-if="pasoActual < 4" class="px-4 pt-3 pb-2">
            <div class="d-flex justify-content-between position-relative mb-2">
              <div
                v-for="paso in 3"
                :key="paso"
                class="d-flex flex-column align-items-center"
                style="z-index: 1; width: 33.33%;"
              >
                <div
                  class="rounded-circle d-flex align-items-center justify-content-center fw-bold mb-1"
                  :class="pasoActual >= paso ? 'bg-tenant text-white' : 'bg-light text-muted'"
                  style="width: 32px; height: 32px; font-size: 0.85rem;"
                >{{ paso }}</div>
                <small :class="pasoActual >= paso ? 'text-tenant fw-semibold' : 'text-muted'" style="font-size: 0.7rem;">
                  {{ ['', 'Receptor', 'Items', 'Confirmar'][paso] }}
                </small>
              </div>
            </div>
          </div>

          <div class="p-4" style="max-height: 65vh; overflow-y: auto;">
            <!-- ═══ PASO 1: Receptor ═══ -->
            <div v-if="pasoActual === 1">
              <h6 class="fw-bold mb-3"><i class="bi bi-person me-2"></i>Datos del receptor</h6>

              <!-- Condición IVA del receptor -->
              <div class="mb-3">
                <label class="form-label fw-semibold">Condición IVA</label>
                <div class="d-flex gap-2 flex-wrap">
                  <button
                    v-for="(nombre, id) in config.condicionesIVA"
                    :key="id"
                    :class="form.condicionIVAReceptor === parseInt(id) ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
                    @click="seleccionarCondicionIVA(parseInt(id))"
                  >
                    {{ nombre }}
                  </button>
                </div>
              </div>

              <!-- Tipo de comprobante (auto) -->
              <div class="alert alert-light border py-2 mb-3">
                <i class="bi bi-info-circle me-1 text-tenant"></i>
                Se emitirá: <strong class="text-tenant">{{ tipoComprobanteAutoNombre }}</strong>
              </div>

              <!-- Tipo de documento -->
              <div class="mb-3" v-if="form.condicionIVAReceptor !== 5 || form.tipoDocReceptor !== 99">
                <label class="form-label fw-semibold">Tipo de documento</label>
                <select v-model="form.tipoDocReceptor" class="form-select">
                  <option v-for="(nombre, id) in config.tiposDocumento" :key="id" :value="parseInt(id)">{{ nombre }}</option>
                </select>
              </div>

              <!-- Número de documento -->
              <div class="mb-3" v-if="form.tipoDocReceptor !== 99">
                <label class="form-label fw-semibold">
                  {{ config.tiposDocumento?.[form.tipoDocReceptor] || 'Documento' }}
                </label>
                <input v-model="form.nroDocReceptor" type="text" class="form-control" placeholder="Ej: 20-12345678-9" />
              </div>

              <!-- Razón social -->
              <div class="mb-3">
                <label class="form-label fw-semibold">Razón Social / Nombre</label>
                <input v-model="form.razonSocialReceptor" type="text" class="form-control" placeholder="Nombre o razón social" />
              </div>

              <!-- Concepto -->
              <div class="mb-3">
                <label class="form-label fw-semibold">Concepto</label>
                <div class="d-flex gap-2">
                  <button
                    v-for="c in conceptos"
                    :key="c.value"
                    :class="form.concepto === c.value ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
                    @click="form.concepto = c.value"
                  >
                    {{ c.label }}
                  </button>
                </div>
              </div>
            </div>

            <!-- ═══ PASO 2: Items ═══ -->
            <div v-if="pasoActual === 2">
              <h6 class="fw-bold mb-3"><i class="bi bi-list-ul me-2"></i>Items de la factura</h6>

              <div v-for="(item, idx) in form.items" :key="idx" class="card border mb-2">
                <div class="card-body p-3">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <small class="badge bg-light text-dark">Item {{ idx + 1 }}</small>
                    <button
                      v-if="form.items.length > 1"
                      @click="form.items.splice(idx, 1)"
                      class="btn btn-sm btn-outline-danger py-0 px-1"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                  <div class="mb-2">
                    <input v-model="item.descripcion" type="text" class="form-control form-control-sm" placeholder="Descripción del producto/servicio" />
                  </div>
                  <div class="row g-2">
                    <div class="col-4">
                      <label class="form-label mb-0" style="font-size: 0.75rem;">Cantidad</label>
                      <input v-model.number="item.cantidad" type="number" step="0.01" min="0.01" class="form-control form-control-sm" />
                    </div>
                    <div class="col-4">
                      <label class="form-label mb-0" style="font-size: 0.75rem;">Precio Unit.</label>
                      <input v-model.number="item.precioUnitario" type="number" step="0.01" min="0" class="form-control form-control-sm" />
                    </div>
                    <div class="col-4" v-if="!esFacturaC">
                      <label class="form-label mb-0" style="font-size: 0.75rem;">IVA %</label>
                      <select v-model.number="item.alicuotaIVA" class="form-select form-select-sm">
                        <option :value="0">0%</option>
                        <option :value="2.5">2.5%</option>
                        <option :value="5">5%</option>
                        <option :value="10.5">10.5%</option>
                        <option :value="21" selected>21%</option>
                        <option :value="27">27%</option>
                      </select>
                    </div>
                    <div class="col-4" v-else>
                      <label class="form-label mb-0" style="font-size: 0.75rem;">Subtotal</label>
                      <div class="form-control form-control-sm bg-light">${{ formatMonto(item.cantidad * item.precioUnitario) }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <button @click="agregarItem" class="btn btn-sm btn-outline-primary w-100">
                <i class="bi bi-plus-lg me-1"></i>Agregar item
              </button>

              <!-- Totales preview -->
              <div class="card mt-3 border-0 bg-light">
                <div class="card-body py-2">
                  <div class="d-flex justify-content-between">
                    <span>Neto:</span>
                    <span>${{ formatMonto(totalesPreview.neto) }}</span>
                  </div>
                  <div v-if="!esFacturaC" class="d-flex justify-content-between">
                    <span>IVA:</span>
                    <span>${{ formatMonto(totalesPreview.iva) }}</span>
                  </div>
                  <div class="d-flex justify-content-between fw-bold border-top pt-1 mt-1">
                    <span>Total:</span>
                    <span class="text-tenant">${{ formatMonto(totalesPreview.total) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ═══ PASO 3: Confirmar ═══ -->
            <div v-if="pasoActual === 3">
              <h6 class="fw-bold mb-3"><i class="bi bi-check2-square me-2"></i>Resumen de la factura</h6>

              <div class="card border mb-3">
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-6">
                      <small class="text-muted d-block">Tipo</small>
                      <strong class="text-tenant">{{ tipoComprobanteAutoNombre }}</strong>
                    </div>
                    <div class="col-6">
                      <small class="text-muted d-block">Concepto</small>
                      <strong>{{ conceptos.find(c => c.value === form.concepto)?.label }}</strong>
                    </div>
                    <div class="col-6">
                      <small class="text-muted d-block">Receptor</small>
                      <strong>{{ form.razonSocialReceptor || 'Consumidor Final' }}</strong>
                    </div>
                    <div class="col-6">
                      <small class="text-muted d-block">Documento</small>
                      <strong>{{ form.nroDocReceptor || 'Sin identificar' }}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Items resumen -->
              <div class="table-responsive mb-3">
                <table class="table table-sm table-bordered mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Descripción</th>
                      <th class="text-center">Cant.</th>
                      <th class="text-end">P. Unit.</th>
                      <th class="text-end" v-if="!esFacturaC">IVA</th>
                      <th class="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, idx) in form.items" :key="idx">
                      <td>{{ item.descripcion }}</td>
                      <td class="text-center">{{ item.cantidad }}</td>
                      <td class="text-end">${{ formatMonto(item.precioUnitario) }}</td>
                      <td class="text-end" v-if="!esFacturaC">{{ item.alicuotaIVA }}%</td>
                      <td class="text-end">${{ formatMonto(item.cantidad * item.precioUnitario) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Totales finales -->
              <div class="card bg-light border-0">
                <div class="card-body py-3">
                  <div class="d-flex justify-content-between mb-1">
                    <span>Importe Neto:</span>
                    <span class="fw-semibold">${{ formatMonto(totalesPreview.neto) }}</span>
                  </div>
                  <div v-if="!esFacturaC" class="d-flex justify-content-between mb-1">
                    <span>IVA:</span>
                    <span class="fw-semibold">${{ formatMonto(totalesPreview.iva) }}</span>
                  </div>
                  <div class="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mt-1">
                    <span>TOTAL:</span>
                    <span class="text-tenant">${{ formatMonto(totalesPreview.total) }}</span>
                  </div>
                </div>
              </div>

              <!-- Opción emitir -->
              <div class="form-check mt-3" v-if="config.configurado">
                <input v-model="form.emitir" class="form-check-input" type="checkbox" id="emitirARCA" />
                <label class="form-check-label" for="emitirARCA">
                  <i class="bi bi-shield-check me-1 text-success"></i>
                  Emitir en ARCA y obtener CAE inmediatamente
                </label>
              </div>
              <div class="alert alert-info py-2 mt-2" v-else>
                <i class="bi bi-info-circle me-1"></i>
                Se guardará como <strong>borrador</strong>. Configurá ARCA para emitir con CAE.
              </div>
            </div>

            <!-- ═══ PASO 4: Resultado ═══ -->
            <div v-if="pasoActual === 4" class="text-center py-3">
              <div v-if="facturaCreada?.estado === 'autorizada'">
                <i class="bi bi-check-circle-fill text-success display-1 d-block mb-3"></i>
                <h4 class="fw-bold text-success">Factura autorizada</h4>
                <p class="text-muted mb-2">
                  {{ facturaCreada.tipoNombre }}
                  {{ String(facturaCreada.puntoVenta).padStart(5, '0') }}-{{ String(facturaCreada.numeroComprobante).padStart(8, '0') }}
                </p>
                <div class="card border-success bg-light mb-3 mx-auto" style="max-width: 400px;">
                  <div class="card-body py-3">
                    <div class="fw-bold text-success mb-1"><i class="bi bi-shield-check me-1"></i>CAE</div>
                    <div class="fs-5 fw-bold font-monospace">{{ facturaCreada.cae }}</div>
                    <small class="text-muted">Vence: {{ formatFechaCAE(facturaCreada.caeFchVto) }}</small>
                  </div>
                </div>
                <div class="fs-4 fw-bold text-tenant">${{ formatMonto(facturaCreada.importeTotal) }}</div>
              </div>
              <div v-else-if="facturaCreada?.estado === 'rechazada'">
                <i class="bi bi-x-circle-fill text-danger display-1 d-block mb-3"></i>
                <h4 class="fw-bold text-danger">Factura rechazada</h4>
                <p class="text-muted">{{ facturaCreada.observaciones }}</p>
                <p>Se guardó como borrador para reintentar.</p>
              </div>
              <div v-else>
                <i class="bi bi-file-earmark-check display-1 d-block mb-3 text-tenant"></i>
                <h4 class="fw-bold">Borrador guardado</h4>
                <p class="text-muted">
                  {{ facturaCreada?.tipoNombre }}
                  #{{ facturaCreada?.numeroComprobante }}
                  — ${{ formatMonto(facturaCreada?.importeTotal) }}
                </p>
                <p class="text-muted small">Podés emitirla a ARCA más adelante.</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-4 py-3 border-top d-flex justify-content-between">
            <button
              v-if="pasoActual > 1 && pasoActual < 4"
              @click="pasoActual--"
              class="btn btn-outline-secondary"
            >
              <i class="bi bi-chevron-left me-1"></i>Anterior
            </button>
            <div v-else></div>

            <div class="d-flex gap-2">
              <button v-if="pasoActual === 4" @click="cerrarModal" class="btn btn-outline-secondary">
                Cerrar
              </button>
              <button
                v-if="pasoActual < 3"
                @click="pasoActual++"
                class="btn btn-tenant"
                :disabled="!puedeAvanzar"
              >
                Siguiente<i class="bi bi-chevron-right ms-1"></i>
              </button>
              <button
                v-if="pasoActual === 3"
                @click="confirmarFactura"
                class="btn btn-tenant"
                :disabled="creando"
              >
                <span v-if="creando" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="bi bi-check2-circle me-1"></i>
                {{ form.emitir ? 'Emitir Factura' : 'Guardar Borrador' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Detalle de Factura -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="facturaDetalle" class="modal-overlay" @click.self="facturaDetalle = null">
        <div class="modal-factura shadow-lg">
          <div class="modal-header-custom px-4 py-3" :class="facturaDetalle.estado === 'autorizada' ? 'bg-success text-white' : 'bg-tenant text-white'">
            <h5 class="mb-0 fw-bold">
              <i class="bi bi-receipt me-2"></i>
              {{ facturaDetalle.tipoNombre }}
              {{ String(facturaDetalle.puntoVenta).padStart(5, '0') }}-{{ String(facturaDetalle.numeroComprobante).padStart(8, '0') }}
            </h5>
            <button @click="facturaDetalle = null" class="btn btn-sm btn-outline-light">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="p-4" style="max-height: 70vh; overflow-y: auto;">
            <!-- Estado + CAE -->
            <div v-if="facturaDetalle.cae" class="alert alert-success py-2 mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <i class="bi bi-shield-check me-1"></i>
                  <strong>CAE:</strong> <span class="font-monospace">{{ facturaDetalle.cae }}</span>
                </div>
                <small>Vto: {{ formatFechaCAE(facturaDetalle.caeFchVto) }}</small>
              </div>
            </div>
            <div v-else-if="facturaDetalle.estado === 'rechazada'" class="alert alert-danger py-2 mb-3">
              <i class="bi bi-x-circle me-1"></i><strong>Rechazada:</strong> {{ facturaDetalle.observaciones }}
            </div>

            <!-- Datos -->
            <div class="row g-3 mb-3">
              <div class="col-6">
                <small class="text-muted d-block">Fecha</small>
                <strong>{{ formatFecha(facturaDetalle.fecha) }}</strong>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Estado</small>
                <span class="badge" :class="{
                  'bg-success': facturaDetalle.estado === 'autorizada',
                  'bg-danger': facturaDetalle.estado === 'rechazada',
                  'bg-secondary': facturaDetalle.estado === 'borrador',
                }">{{ facturaDetalle.estado }}</span>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Receptor</small>
                <strong>{{ facturaDetalle.razonSocialReceptor || 'Consumidor Final' }}</strong>
              </div>
              <div class="col-6">
                <small class="text-muted d-block">Documento</small>
                <strong>{{ facturaDetalle.nroDocReceptor !== '0' ? facturaDetalle.nroDocReceptor : 'Sin identificar' }}</strong>
              </div>
            </div>

            <!-- Items -->
            <div class="table-responsive mb-3">
              <table class="table table-sm table-bordered mb-0">
                <thead class="thead-tenant">
                  <tr>
                    <th>Descripción</th>
                    <th class="text-center">Cant.</th>
                    <th class="text-end">P. Unit.</th>
                    <th class="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in facturaDetalle.items" :key="item._id">
                    <td>{{ item.descripcion }}</td>
                    <td class="text-center">{{ item.cantidad }}</td>
                    <td class="text-end">${{ formatMonto(item.precioUnitario) }}</td>
                    <td class="text-end">${{ formatMonto(item.subtotal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Totales -->
            <div class="card bg-light border-0">
              <div class="card-body py-3">
                <div class="d-flex justify-content-between mb-1">
                  <span>Neto:</span>
                  <span>${{ formatMonto(facturaDetalle.importeNeto) }}</span>
                </div>
                <div v-if="facturaDetalle.importeIVA > 0" class="d-flex justify-content-between mb-1">
                  <span>IVA:</span>
                  <span>${{ formatMonto(facturaDetalle.importeIVA) }}</span>
                </div>
                <div class="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mt-1">
                  <span>TOTAL:</span>
                  <span class="text-tenant">${{ formatMonto(facturaDetalle.importeTotal) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer del detalle -->
          <div class="px-4 py-3 border-top d-flex justify-content-between">
            <div>
              <button
                v-if="facturaDetalle.estado === 'borrador'"
                @click="eliminarFacturaHandler(facturaDetalle)"
                class="btn btn-sm btn-outline-danger"
              >
                <i class="bi bi-trash me-1"></i>Eliminar
              </button>
            </div>
            <div class="d-flex gap-2">
              <button @click="facturaDetalle = null" class="btn btn-outline-secondary">Cerrar</button>
              <!-- Emitir borrador -->
              <button
                v-if="facturaDetalle.estado === 'borrador' && config.configurado"
                @click="emitirFacturaHandler(facturaDetalle)"
                class="btn btn-success"
                :disabled="emitiendo"
              >
                <span v-if="emitiendo" class="spinner-border spinner-border-sm me-1"></span>
                <i v-else class="bi bi-shield-check me-1"></i>Emitir en ARCA
              </button>
              <!-- Nota de Crédito (solo facturas autorizadas con ARCA configurado) -->
              <button
                v-if="facturaDetalle.estado === 'autorizada' && [1,6,11].includes(facturaDetalle.tipoComprobante) && config.configurado"
                @click="abrirModalNC(facturaDetalle)"
                class="btn btn-outline-warning"
                title="Crear Nota de Crédito electrónica"
              >
                <i class="bi bi-file-earmark-minus me-1"></i>Nota de Crédito
              </button>
              <span
                v-else-if="facturaDetalle.estado === 'autorizada' && [1,6,11].includes(facturaDetalle.tipoComprobante) && !config.configurado"
                class="text-muted small align-self-center"
                title="ARCA no está configurado para este tenant"
              >
                <i class="bi bi-exclamation-triangle me-1 text-warning"></i>ARCA no configurado
              </span>
            </div>
          </div>
        </div>
      </div>
    </teleport>

    <!-- ═══════════════════════════════════════ -->
    <!-- MODAL: Nota de Crédito -->
    <!-- ═══════════════════════════════════════ -->
    <teleport to="body">
      <div v-if="mostrarModalNC" class="modal-overlay" @click.self="mostrarModalNC = false">
        <div class="modal-factura shadow-lg" style="max-width: 480px;">
          <div class="modal-header-custom bg-warning px-4 py-3">
            <h5 class="mb-0 fw-bold text-dark">
              <i class="bi bi-file-earmark-minus me-2"></i>Crear Nota de Crédito
            </h5>
            <button @click="mostrarModalNC = false" class="btn btn-sm btn-outline-dark">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
          <div class="p-4">
            <div v-if="facturaNC" class="alert alert-light border mb-3 py-2">
              <small class="text-muted d-block">Factura original a acreditar</small>
              <strong>{{ facturaNC.tipoNombre }} {{ String(facturaNC.puntoVenta).padStart(5,'0') }}-{{ String(facturaNC.numeroComprobante).padStart(8,'0') }}</strong>
              — ${{ formatMonto(facturaNC.importeTotal) }}
            </div>
            <div class="mb-3">
              <label class="form-label fw-semibold">Motivo</label>
              <input v-model="motivoNC" type="text" class="form-control" placeholder="Ej: Devolución de mercadería, error en precio..." />
            </div>
            <div v-if="config.configurado" class="form-check mb-3">
              <input v-model="emitirNC" class="form-check-input" type="checkbox" id="emitirNCCheck" />
              <label class="form-check-label" for="emitirNCCheck">
                <i class="bi bi-shield-check me-1 text-success"></i>Emitir en ARCA y obtener CAE
              </label>
            </div>
            <div v-else class="alert alert-info py-2">
              <i class="bi bi-info-circle me-1"></i>Se guardará como <strong>borrador</strong>.
            </div>
            <p class="text-muted small mb-0">
              Se creará una {{ ncTipoNombre }} por el mismo monto total (${{ facturaNC ? formatMonto(facturaNC.importeTotal) : '0' }}).
            </p>
          </div>
          <div class="px-4 py-3 border-top d-flex justify-content-end gap-2">
            <button @click="mostrarModalNC = false" class="btn btn-outline-secondary">Cancelar</button>
            <button @click="confirmarNC" class="btn btn-warning text-dark" :disabled="creandoNC">
              <span v-if="creandoNC" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2 me-1"></i>
              {{ emitirNC ? 'Crear y emitir NC' : 'Crear como borrador' }}
            </button>
          </div>
        </div>
      </div>
    </teleport>
    </template><!-- end v-else (config.configurado) -->
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';
import {
  obtenerConfigFacturacion,
  obtenerFacturas,
  crearFactura,
  emitirFactura,
  eliminarFactura,
  crearNotaCredito,
  emitirLote,
} from '@/services/facturaService';

export default {
  name: 'FacturasView',
  setup() {
    const cargando = ref(false);
    const facturas = ref([]);
    const page = ref(1);
    const totalPages = ref(1);
    const totalFacturas = ref(0);
    const filtroEstado = ref('');
    const mostrarModal = ref(false);
    const pasoActual = ref(1);
    const creando = ref(false);
    const emitiendo = ref(false);
    const facturaCreada = ref(null);
    const facturaDetalle = ref(null);

    // Batch emit
    const seleccionados = ref([]);
    const emitiendoLote = ref(false);
    const resultadoLote = ref(null);

    // Nota de Crédito
    const mostrarModalNC = ref(false);
    const facturaNC = ref(null);
    const motivoNC = ref('');
    const emitirNC = ref(false);
    const creandoNC = ref(false);

    const config = reactive({
      configurado: false,
      condicionIVA: 'monotributista',
      razonSocial: '',
      puntoVenta: 1,
      cuit: '',
      production: false,
      tiposComprobante: {},
      condicionesIVA: { 5: 'Consumidor Final' },
      tiposDocumento: { 99: 'Sin identificar' },
    });

    const form = reactive({
      condicionIVAReceptor: 5,
      tipoDocReceptor: 99,
      nroDocReceptor: '',
      razonSocialReceptor: '',
      concepto: 1,
      emitir: false,
      items: [{ descripcion: '', cantidad: 1, precioUnitario: 0, alicuotaIVA: 21 }],
    });

    const filtrosEstado = [
      { value: '', label: 'Todas', icon: 'bi bi-list' },
      { value: 'autorizada', label: 'Autorizadas', icon: 'bi bi-check-circle' },
      { value: 'borrador', label: 'Borradores', icon: 'bi bi-pencil' },
      { value: 'rechazada', label: 'Rechazadas', icon: 'bi bi-x-circle' },
    ];

    const conceptos = [
      { value: 1, label: 'Productos' },
      { value: 2, label: 'Servicios' },
      { value: 3, label: 'Productos y Servicios' },
    ];

    // ═══ Computed ═══

    const esFacturaC = computed(() => {
      return config.condicionIVA === 'monotributista' || config.condicionIVA === 'exento';
    });

    const tipoComprobanteAutoNombre = computed(() => {
      if (config.condicionIVA === 'responsable_inscripto') {
        return form.condicionIVAReceptor === 1 ? 'Factura A' : 'Factura B';
      }
      return 'Factura C';
    });

    const ncTipoNombre = computed(() => {
      if (!facturaNC.value) return 'Nota de Crédito';
      const map = { 1: 'Nota de Crédito A', 6: 'Nota de Crédito B', 11: 'Nota de Crédito C' };
      return map[facturaNC.value.tipoComprobante] || 'Nota de Crédito';
    });

    const totalesPreview = computed(() => {
      let neto = 0;
      let iva = 0;
      for (const item of form.items) {
        const sub = (item.cantidad || 0) * (item.precioUnitario || 0);
        neto += sub;
        if (!esFacturaC.value) {
          iva += sub * ((item.alicuotaIVA || 0) / 100);
        }
      }
      return {
        neto: Math.round(neto * 100) / 100,
        iva: Math.round(iva * 100) / 100,
        total: Math.round((neto + iva) * 100) / 100,
      };
    });

    const puedeAvanzar = computed(() => {
      if (pasoActual.value === 1) {
        if (form.condicionIVAReceptor === 1 && !form.nroDocReceptor) return false;
        return true;
      }
      if (pasoActual.value === 2) {
        return form.items.length > 0 &&
          form.items.every(i => i.descripcion && i.cantidad > 0 && i.precioUnitario > 0);
      }
      return true;
    });

    // ═══ Métodos ═══

    async function cargarConfig() {
      try {
        const { data } = await obtenerConfigFacturacion();
        Object.assign(config, data);
      } catch (err) {
        console.error('Error cargando config facturación:', err);
      }
    }

    async function cargarFacturas() {
      cargando.value = true;
      seleccionados.value = [];
      resultadoLote.value = null;
      try {
        const { data } = await obtenerFacturas(page.value, 20, filtroEstado.value);
        facturas.value = data.facturas;
        totalPages.value = data.pages;
        totalFacturas.value = data.total;
      } catch (err) {
        console.error('Error cargando facturas:', err);
      } finally {
        cargando.value = false;
      }
    }

    function abrirNuevaFactura() {
      pasoActual.value = 1;
      facturaCreada.value = null;
      form.condicionIVAReceptor = 5;
      form.tipoDocReceptor = 99;
      form.nroDocReceptor = '';
      form.razonSocialReceptor = '';
      form.concepto = 1;
      form.emitir = false;
      form.items = [{ descripcion: '', cantidad: 1, precioUnitario: 0, alicuotaIVA: 21 }];
      mostrarModal.value = true;
    }

    function cerrarModal() {
      mostrarModal.value = false;
      if (facturaCreada.value) cargarFacturas();
    }

    function seleccionarCondicionIVA(id) {
      form.condicionIVAReceptor = id;
      // Auto-seleccionar tipo de documento
      if (id === 1) {
        form.tipoDocReceptor = 80; // CUIT para RI
      } else if (id === 5) {
        form.tipoDocReceptor = 99; // Sin ID para CF
      } else {
        form.tipoDocReceptor = 96; // DNI por defecto
      }
    }

    function agregarItem() {
      form.items.push({ descripcion: '', cantidad: 1, precioUnitario: 0, alicuotaIVA: 21 });
    }

    async function confirmarFactura() {
      creando.value = true;
      try {
        const { data } = await crearFactura({
          tipoDocReceptor: form.tipoDocReceptor,
          nroDocReceptor: form.nroDocReceptor || '0',
          razonSocialReceptor: form.razonSocialReceptor,
          condicionIVAReceptor: form.condicionIVAReceptor,
          concepto: form.concepto,
          items: form.items,
          emitir: form.emitir,
        });
        facturaCreada.value = data;
        pasoActual.value = 4;
      } catch (err) {
        alert(err.response?.data?.error || 'Error al crear factura');
      } finally {
        creando.value = false;
      }
    }

    function verDetalle(factura) {
      facturaDetalle.value = factura;
    }

    async function emitirFacturaHandler(factura) {
      emitiendo.value = true;
      try {
        const { data } = await emitirFactura(factura._id);
        facturaDetalle.value = {
          ...data,
          tipoNombre: data.tipoNombre || factura.tipoNombre,
        };
        cargarFacturas();
      } catch (err) {
        alert(err.response?.data?.error || 'Error al emitir');
      } finally {
        emitiendo.value = false;
      }
    }

    async function eliminarFacturaHandler(factura) {
      if (!confirm('¿Eliminar este borrador?')) return;
      try {
        await eliminarFactura(factura._id);
        facturaDetalle.value = null;
        cargarFacturas();
      } catch (err) {
        alert(err.response?.data?.error || 'Error al eliminar');
      }
    }

    // ── Batch emit ──
    function toggleSeleccion(id) {
      const idx = seleccionados.value.indexOf(id);
      if (idx === -1) seleccionados.value.push(id);
      else seleccionados.value.splice(idx, 1);
    }

    function toggleSelTodos(e) {
      if (e.target.checked) {
        seleccionados.value = facturas.value.map(f => f._id);
      } else {
        seleccionados.value = [];
      }
    }

    async function emitirLoteHandler() {
      if (seleccionados.value.length === 0) return;
      if (!confirm(`¿Emitir ${seleccionados.value.length} factura/s en ARCA?`)) return;
      emitiendoLote.value = true;
      try {
        const { data } = await emitirLote(seleccionados.value);
        resultadoLote.value = data;
        await cargarFacturas();
      } catch (err) {
        alert(err.response?.data?.error || 'Error al emitir lote');
      } finally {
        emitiendoLote.value = false;
      }
    }

    // ── Nota de Crédito ──
    function abrirModalNC(factura) {
      facturaNC.value = factura;
      motivoNC.value = '';
      emitirNC.value = false;
      mostrarModalNC.value = true;
    }

    async function confirmarNC() {
      if (!facturaNC.value) return;
      creandoNC.value = true;
      try {
        const { data } = await crearNotaCredito(facturaNC.value._id, {
          motivo: motivoNC.value || 'Anulación de comprobante',
          emitir: emitirNC.value,
        });
        mostrarModalNC.value = false;
        facturaDetalle.value = null;
        await cargarFacturas();
        // Mostrar la NC creada
        alert(`${data.tipoNombre || 'Nota de Crédito'} creada correctamente${data.cae ? ` — CAE: ${data.cae}` : ' (borrador)'}`);
      } catch (err) {
        alert(err.response?.data?.error || 'Error al crear Nota de Crédito');
      } finally {
        creandoNC.value = false;
      }
    }

    function letraComprobante(tipo) {
      if ([1, 2, 3].includes(tipo)) return 'A';
      if ([6, 7, 8].includes(tipo)) return 'B';
      return 'C';
    }

    function formatMonto(n) {
      return (n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function formatFecha(fecha) {
      return new Date(fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function formatFechaCAE(str) {
      if (!str || str.length < 8) return str;
      return `${str.slice(6, 8)}/${str.slice(4, 6)}/${str.slice(0, 4)}`;
    }

    onMounted(async () => {
      await cargarConfig();
      await cargarFacturas();
    });

    return {
      cargando, facturas, page, totalPages, totalFacturas, filtroEstado, filtrosEstado,
      mostrarModal, pasoActual, creando, emitiendo,
      facturaCreada, facturaDetalle,
      config, form, conceptos,
      esFacturaC, tipoComprobanteAutoNombre, totalesPreview, puedeAvanzar,
      cargarFacturas, abrirNuevaFactura, cerrarModal,
      seleccionados, emitiendoLote, resultadoLote, toggleSeleccion, toggleSelTodos, emitirLoteHandler,
      mostrarModalNC, facturaNC, motivoNC, emitirNC, creandoNC, ncTipoNombre,
      abrirModalNC, confirmarNC,
      seleccionarCondicionIVA, agregarItem, confirmarFactura,
      verDetalle, emitirFacturaHandler, eliminarFacturaHandler,
      letraComprobante, formatMonto, formatFecha, formatFechaCAE,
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

.modal-factura {
  background: white;
  border-radius: 12px;
  width: 95%;
  max-width: 600px;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bg-tenant {
  background-color: var(--primary-color) !important;
}
</style>
