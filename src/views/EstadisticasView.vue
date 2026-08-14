<template>
  <div class="container mt-4">
    <!-- Header -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-3 gap-3">
      <div>
        <h1 class="fw-bold mb-0 text-tenant">
          <i class="bi bi-graph-up me-2"></i>Reportes
        </h1>
        <small class="text-muted">Ventas, balance, márgenes y métricas avanzadas</small>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <label class="small text-muted mb-0">Desde</label>
        <input type="month" v-model="filtroDesde" :max="filtroHasta || maxMes" class="form-control form-control-sm" style="width:140px;" />
        <label class="small text-muted mb-0">Hasta</label>
        <input type="month" v-model="filtroHasta" :min="filtroDesde" :max="maxMes" class="form-control form-control-sm" style="width:140px;" />
        <button @click="cargarDatos(true)" class="btn btn-tenant btn-sm" :disabled="cargando">
          <i class="bi bi-funnel me-1"></i>Filtrar
        </button>
        <button @click="cargarDatos(true)" class="btn btn-outline-secondary btn-sm" :disabled="cargando" title="Actualizar">
          <i class="bi bi-arrow-clockwise"></i>
        </button>
      </div>
    </div>

    <!-- Tabs básico / avanzado / dólar -->
    <ul class="nav nav-tabs mb-4" role="tablist">
      <li class="nav-item">
        <button class="nav-link" :class="tabActiva === 'basico' ? 'active fw-semibold' : ''"
          @click="tabActiva = 'basico'">
          <i class="bi bi-bar-chart me-1"></i>Resumen
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="tabActiva === 'avanzado' ? 'active fw-semibold' : ''"
          @click="tabActiva = 'avanzado'">
          <i class="bi bi-speedometer2 me-1"></i>Avanzado
        </button>
      </li>
      <li class="nav-item">
        <button class="nav-link" :class="tabActiva === 'dolar' ? 'active fw-semibold' : ''"
          @click="tabActiva = 'dolar'">
          <i class="bi bi-currency-dollar me-1"></i>Dólar e Inflación
        </button>
      </li>
    </ul>

    <!-- Banner recordatorio de ajuste de precios -->
    <div v-if="mostrarBannerAjuste" class="alert alert-warning shadow-sm d-flex align-items-center justify-content-between mb-4">
      <div>
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        <strong>Recordatorio:</strong> Han pasado {{ diasDesdeUltimoAjuste }} días desde tu último ajuste masivo de precios.
        Considerá actualizar los precios para mantener tus márgenes.
      </div>
      <button @click="modalAjuste = true" class="btn btn-warning btn-sm flex-shrink-0 ms-3">
        <i class="bi bi-gear me-1"></i>Ajustar precios
      </button>
    </div>

    <!-- Spinner -->
    <appSpinner v-if="cargando">Cargando estadísticas...</appSpinner>

    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger shadow-sm">
      <i class="bi bi-exclamation-octagon me-2"></i>{{ error }}
    </div>

    <template v-else-if="datos">

      <!-- ═══════════════ TAB RESUMEN (BÁSICO) ═══════════════ -->
      <div v-if="tabActiva === 'basico'">

      <!-- Tarjetas de resumen -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm text-center h-100">
            <div class="card-body">
              <i class="bi bi-receipt display-6 text-tenant"></i>
              <h3 class="fw-bold mt-2 mb-0">{{ datos.resumen.totalVentas }}</h3>
              <small class="text-muted">Ventas hoy</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm text-center h-100">
            <div class="card-body">
              <i class="bi bi-cash-coin display-6 text-success"></i>
              <h3 class="fw-bold mt-2 mb-0 text-success">${{ fmt(datos.resumen.totalCobrado) }}</h3>
              <small class="text-muted">Cobrado hoy</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm text-center h-100">
            <div class="card-body">
              <i class="bi bi-wallet2 display-6 text-warning"></i>
              <h3 class="fw-bold mt-2 mb-0 text-warning">${{ fmt(datos.resumen.gastosRecurrentesMensuales) }}</h3>
              <small class="text-muted">Gastos mensuales</small>
            </div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <router-link to="/libro-cuentas" class="card border-0 shadow-sm text-center h-100 text-decoration-none" style="cursor:pointer">
            <div class="card-body d-flex flex-column align-items-center justify-content-center">
              <i class="bi bi-journal-bookmark display-6 text-primary"></i>
              <h6 class="fw-bold mt-2 mb-1 text-primary">Libro de Cuentas</h6>
              <small class="text-muted">Ver todos los movimientos</small>
              <span class="btn btn-sm btn-outline-primary mt-2 px-3">
                <i class="bi bi-arrow-right me-1"></i>Ir al libro
              </span>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Graficos -->
      <div class="row g-4">

        <!-- ══ Cotización Dólar (mini resumen) ══ -->
        <div class="col-12" v-if="dolar && dolar.length > 0">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
              <h5 class="mb-0 fw-bold"><i class="bi bi-currency-dollar me-2 text-success"></i>Cotización del Dólar</h5>
              <button class="btn btn-sm btn-outline-success" @click="tabActiva = 'dolar'">
                <i class="bi bi-arrow-right me-1"></i>Ver detalle completo
              </button>
            </div>
            <div class="card-body py-2">
              <div class="row g-2">
                <div v-for="d in dolar.filter(x => ['oficial','blue','tarjeta'].includes(x.casa))" :key="d.casa" class="col-4 text-center">
                  <div class="border rounded p-2">
                    <div class="text-muted small text-capitalize">{{ d.nombre }}</div>
                    <div class="fw-bold"><span class="text-success">${{ fmt(d.compra) }}</span> / <span class="text-danger">${{ fmt(d.venta) }}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ══ Métricas avanzadas ══ -->
      </div><!-- /row g-4 básico -->
      </div><!-- /tab básico -->

      <!-- ═══════════════ TAB DÓLAR E INFLACIÓN ═══════════════ -->
      <div v-if="tabActiva === 'dolar'">
        <div class="row g-4">

          <!-- ══ Cotización Dólar completa ══ -->
          <div class="col-12" v-if="dolar && dolar.length > 0">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white">
                <h5 class="mb-0 fw-bold"><i class="bi bi-currency-dollar me-2 text-success"></i>Cotización del Dólar</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div v-for="d in dolar.filter(x => ['oficial','blue','bolsa','tarjeta'].includes(x.casa))" :key="d.casa" class="col-6 col-md-3">
                    <div class="border rounded p-3 text-center h-100">
                      <div class="text-muted small mb-1 text-capitalize">{{ d.nombre }}</div>
                      <div class="fw-bold fs-5">
                        <span class="text-success">${{ fmt(d.compra) }}</span>
                        <span class="text-muted mx-1">/</span>
                        <span class="text-danger">${{ fmt(d.venta) }}</span>
                      </div>
                      <div class="text-muted small mt-1">compra / venta</div>
                    </div>
                  </div>
                </div>
                <!-- Equivalencias en USD -->
                <div v-if="dolarBlue && datos" class="mt-3 p-3 bg-light rounded">
                  <h6 class="fw-bold mb-2"><i class="bi bi-arrow-left-right me-2"></i>Equivalencias (dólar blue: ${{ fmt(dolarBlue) }})</h6>
                  <div class="row g-2">
                    <div class="col-6 col-md-3">
                      <small class="text-muted d-block">Cobrado hoy</small>
                      <span class="fw-bold text-primary">USD {{ fmt(toUSD(datos.resumen.totalCobrado)) }}</span>
                    </div>
                    <div class="col-6 col-md-3">
                      <small class="text-muted d-block">Deuda total</small>
                      <span class="fw-bold text-danger">USD {{ fmt(toUSD(datos.resumen.deudaTotal)) }}</span>
                    </div>
                    <div class="col-6 col-md-3" v-if="datos.metricas">
                      <small class="text-muted d-block">Capital inventario</small>
                      <span class="fw-bold text-info">USD {{ fmt(toUSD(datos.metricas.roi.valorInventario)) }}</span>
                    </div>
                    <div class="col-6 col-md-3">
                      <small class="text-muted d-block">Gastos mensuales</small>
                      <span class="fw-bold text-warning">USD {{ fmt(toUSD(datos.resumen.gastosRecurrentesMensuales)) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ══ Inflación + Ajuste de Precios ══ -->
          <div class="col-12" v-if="inflacion">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold"><i class="bi bi-graph-up-arrow me-2 text-danger"></i>Inflación (IPC)</h5>
                <button @click="modalAjuste = true" class="btn btn-sm btn-outline-warning">
                  <i class="bi bi-gear me-1"></i>Ajustar precios
                </button>
              </div>
              <div class="card-body">
                <div class="row g-3 mb-3">
                  <div class="col-6 col-md-4">
                    <div class="border rounded p-3 text-center h-100 border-danger">
                      <div class="text-muted small mb-1">Interanual</div>
                      <div class="display-6 fw-bold text-danger">{{ inflacion.interanual }}%</div>
                      <div class="text-muted small mt-1">últimos 12 meses</div>
                    </div>
                  </div>
                  <div class="col-6 col-md-4" v-if="inflacion.ultimoMes">
                    <div class="border rounded p-3 text-center h-100">
                      <div class="text-muted small mb-1">Último mes</div>
                      <div class="fs-3 fw-bold text-warning">{{ inflacion.ultimoMes.valor }}%</div>
                      <div class="text-muted small mt-1">{{ formatFecha(inflacion.ultimoMes.fecha) }}</div>
                    </div>
                  </div>
                  <div class="col-12 col-md-4">
                    <div class="border rounded p-3 text-center h-100 bg-warning bg-opacity-10">
                      <div class="text-muted small mb-1"><i class="bi bi-lightbulb me-1"></i>Sugerencia</div>
                      <div class="fs-5 fw-bold text-dark">Ajustar +{{ inflacion.ultimoMes ? inflacion.ultimoMes.valor : '...' }}%</div>
                      <div class="text-muted small mt-1">para mantener márgenes</div>
                      <button @click="ajustePorcentaje = inflacion.ultimoMes?.valor; modalAjuste = true" class="btn btn-sm btn-warning mt-2">
                        <i class="bi bi-arrow-up-right me-1"></i>Aplicar sugerencia
                      </button>
                    </div>
                  </div>
                </div>
                <!-- Mini tabla de inflación mensual -->
                <div class="table-responsive">
                  <table class="table table-sm table-hover align-middle mb-0">
                    <thead class="table-light">
                      <tr>
                        <th>Mes</th>
                        <th v-for="m in inflacion.mensual" :key="m.fecha" class="text-center" style="font-size:0.75rem;">
                          {{ new Date(m.fecha).toLocaleDateString('es-AR', { month: 'short', year: '2-digit' }) }}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="fw-semibold">IPC %</td>
                        <td v-for="m in inflacion.mensual" :key="m.fecha" class="text-center">
                          <span class="badge" :class="m.valor >= 5 ? 'bg-danger' : m.valor >= 3 ? 'bg-warning text-dark' : 'bg-success'">
                            {{ m.valor }}%
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div><!-- /tab dolar -->

      <!-- ═══════════════ TAB AVANZADO ═══════════════ -->
      <div v-if="tabActiva === 'avanzado'">
      <div class="row g-4">

        <!-- ══ Métricas avanzadas ══ -->
        <div class="col-12" v-if="datos.metricas">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-bold"><i class="bi bi-speedometer2 me-2 text-tenant"></i>Métricas avanzadas</h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <!-- ROI sobre stock -->
                <div class="col-12 col-md-4">
                  <div class="border rounded p-3 h-100 text-center" :class="datos.metricas.roi.roiPorcentaje >= 30 ? 'border-success' : 'border-warning'">
                    <div class="text-muted small mb-1"><i class="bi bi-graph-up-arrow me-1"></i>ROI sobre inventario</div>
                    <div class="display-6 fw-bold" :class="datos.metricas.roi.roiPorcentaje >= 30 ? 'text-success' : 'text-warning'">
                      {{ datos.metricas.roi.roiPorcentaje }}%
                    </div>
                    <div class="text-muted small mt-2">
                      Capital invertido: ${{ fmt(datos.metricas.roi.valorInventario) }}<br>
                      Ganancia potencial: <span class="text-success fw-semibold">${{ fmt(datos.metricas.roi.gananciaInventario) }}</span>
                    </div>
                    <div class="mt-2">
                      <span class="badge" :class="datos.metricas.roi.roiPorcentaje >= 50 ? 'bg-success' : datos.metricas.roi.roiPorcentaje >= 25 ? 'bg-warning text-dark' : 'bg-danger'">
                        {{ datos.metricas.roi.roiPorcentaje >= 50 ? 'Excelente' : datos.metricas.roi.roiPorcentaje >= 25 ? 'Bueno' : 'Bajo' }}
                      </span>
                    </div>
                  </div>
                </div>
                <!-- Margen bruto global -->
                <div class="col-12 col-md-4">
                  <div class="border rounded p-3 h-100 text-center" :class="datos.metricas.margenBruto.margenPorcentaje >= 30 ? 'border-success' : 'border-warning'">
                    <div class="text-muted small mb-1"><i class="bi bi-percent me-1"></i>Margen bruto global</div>
                    <div class="display-6 fw-bold" :class="datos.metricas.margenBruto.margenPorcentaje >= 30 ? 'text-success' : 'text-warning'">
                      {{ datos.metricas.margenBruto.margenPorcentaje }}%
                    </div>
                    <div class="text-muted small mt-2">
                      Total vendido: ${{ fmt(datos.metricas.margenBruto.totalVentas) }}<br>
                      Ganancia bruta: <span class="text-success fw-semibold">${{ fmt(datos.metricas.margenBruto.gananciaBruta) }}</span>
                    </div>
                    <div class="mt-2">
                      <span class="badge" :class="datos.metricas.margenBruto.margenPorcentaje >= 40 ? 'bg-success' : datos.metricas.margenBruto.margenPorcentaje >= 20 ? 'bg-warning text-dark' : 'bg-danger'">
                        {{ datos.metricas.margenBruto.margenPorcentaje >= 40 ? 'Excelente' : datos.metricas.margenBruto.margenPorcentaje >= 20 ? 'Aceptable' : 'Bajo' }}
                      </span>
                    </div>
                  </div>
                </div>
                <!-- Punto de equilibrio -->
                <div class="col-12 col-md-4">
                  <div class="border rounded p-3 h-100 text-center"
                    :class="datos.metricas.breakEven.cubiertoPorcentaje >= 100 ? 'border-success' : 'border-danger'">
                    <div class="text-muted small mb-1"><i class="bi bi-bullseye me-1"></i>Punto de equilibrio</div>
                    <div class="fw-bold fs-5 mt-1">${{ fmt(datos.metricas.breakEven.ventasNecesarias) }}/mes</div>
                    <div class="text-muted small mt-1">para cubrir gastos fijos + sueldos</div>
                    <div class="mt-2" v-if="datos.metricas.breakEven.cubiertoPorcentaje !== null">
                      <div class="progress" style="height: 8px;">
                        <div
                          class="progress-bar"
                          :class="datos.metricas.breakEven.cubiertoPorcentaje >= 100 ? 'bg-success' : datos.metricas.breakEven.cubiertoPorcentaje >= 70 ? 'bg-warning' : 'bg-danger'"
                          :style="{ width: Math.min(datos.metricas.breakEven.cubiertoPorcentaje, 100) + '%' }"
                        ></div>
                      </div>
                      <small class="text-muted mt-1 d-block">
                        Promedio mensual cubre el
                        <span class="fw-bold" :class="datos.metricas.breakEven.cubiertoPorcentaje >= 100 ? 'text-success' : 'text-danger'">
                          {{ datos.metricas.breakEven.cubiertoPorcentaje }}%
                        </span>
                        del punto de equilibrio
                      </small>
                    </div>
                    <div class="mt-2">
                      <span class="badge text-muted">
                        Margen contrib.: {{ datos.metricas.breakEven.margenContribucionPromedio }}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ══ Rotación de inventario ══ -->
        <div class="col-12" v-if="datos.metricas && datos.metricas.rotacionInventario.length > 0">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-bold"><i class="bi bi-arrow-repeat me-2 text-tenant"></i>Rotación de inventario <small class="text-muted fw-normal">(últimos 30 días)</small></h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Producto</th>
                      <th class="text-center">Vendidos (30d)</th>
                      <th class="text-center">Stock actual</th>
                      <th class="text-center">Días de stock</th>
                      <th class="text-end">Capital inmovilizado</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in datos.metricas.rotacionInventario" :key="r._id">
                      <td><strong>{{ r.nombre }}</strong></td>
                      <td class="text-center">
                        <span class="badge bg-success rounded-pill">{{ r.unidadesVendidas30d }}</span>
                      </td>
                      <td class="text-center">{{ r.stockActual }}</td>
                      <td class="text-center">
                        <span
                          v-if="r.diasStock !== null"
                          class="badge"
                          :class="r.diasStock <= 7 ? 'bg-danger' : r.diasStock <= 30 ? 'bg-warning text-dark' : 'bg-success'"
                          :title="r.diasStock + ' días hasta agotar stock'"
                        >
                          {{ r.diasStock }}d
                        </span>
                        <span v-else class="text-muted">—</span>
                      </td>
                      <td class="text-end">
                        <span class="text-muted">${{ fmt(r.capitalInmovilizado) }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="card-footer bg-light py-2">
                <small class="text-muted">
                  <i class="bi bi-info-circle me-1"></i>
                  "Días de stock" = tiempo estimado hasta agotar al ritmo actual de ventas.
                  <span class="badge bg-danger me-1">Rojo &le;7d</span>
                  <span class="badge bg-warning text-dark me-1">&le;30d</span>
                  <span class="badge bg-success">&gt;30d</span>
                </small>
              </div>
            </div>
          </div>
        </div>


        <div class="col-12">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-bold"><i class="bi bi-bar-chart-line me-2"></i>Balance mensual (detallado)</h5>
            </div>
            <div class="card-body" v-if="datos.balanceMensual.length > 0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th>Mes</th>
                      <th class="text-end text-success">Ingresos</th>
                      <th class="text-end text-danger">Compras stock</th>
                      <th class="text-end text-danger">Gastos fijos</th>
                      <th class="text-end text-danger">Sueldos</th>
                      <th class="text-end text-danger">Total egresos</th>
                      <th class="text-end">Balance</th>
                      <th v-if="dolarBlue" class="text-end text-primary">Balance USD</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="m in datos.balanceMensual" :key="m.mes">
                      <td class="fw-semibold">{{ mesToNombre(m.mes) }}</td>
                      <td class="text-end text-success">${{ fmt(m.ingresos) }}</td>
                      <td class="text-end text-muted">${{ fmt(m.detalle?.compras ?? 0) }}</td>
                      <td class="text-end text-muted">${{ fmt(m.detalle?.gastosFijos ?? 0) }}</td>
                      <td class="text-end text-muted">${{ fmt(m.detalle?.sueldos ?? 0) }}</td>
                      <td class="text-end text-danger fw-semibold">${{ fmt(m.egresos) }}</td>
                      <td class="text-end fw-bold" :class="(m.ingresos - m.egresos) >= 0 ? 'text-success' : 'text-danger'">
                        ${{ fmt(m.ingresos - m.egresos) }}
                      </td>
                      <td v-if="dolarBlue" class="text-end text-primary">
                        USD {{ fmt(toUSD(m.ingresos - m.egresos)) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <!-- Chart visual -->
              <div style="height: 280px;" class="mt-3">
                <Bar :data="chartBalance" :options="chartOptions" />
              </div>
            </div>
            <p v-else class="text-muted text-center py-4">No hay datos de balance para mostrar</p>
          </div>
        </div>

        <!-- ══ Comparación Estacional ══ -->
        <div class="row g-3 mb-4" v-if="datos.comparacionEstacional && Object.keys(datos.comparacionEstacional.data).length > 0">
          <div class="col-12">
            <div class="card border-0 shadow-sm">
              <div class="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold">
                  <i class="bi bi-calendar3 me-2 text-tenant"></i>Comparación Estacional
                  <span class="badge ms-2 fw-normal fs-6"
                    :class="{
                      'bg-warning text-dark': datos.comparacionEstacional.estacionActual === 'verano',
                      'bg-success': datos.comparacionEstacional.estacionActual === 'otono',
                      'bg-primary': datos.comparacionEstacional.estacionActual === 'invierno',
                      'bg-info text-dark': datos.comparacionEstacional.estacionActual === 'primavera',
                    }">
                    {{ nombreEstacion(datos.comparacionEstacional.estacionActual) }} actual
                  </span>
                </h5>
                <small class="text-muted">Hemisferio sur · últimos 2 años</small>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive">
                  <table class="table table-hover align-middle mb-0">
                    <thead class="thead-tenant">
                      <tr>
                        <th>Estación</th>
                        <th v-for="anio in Object.keys(datos.comparacionEstacional.data).sort()" :key="anio" class="text-center" colspan="3">
                          {{ anio }}
                        </th>
                      </tr>
                      <tr class="table-light" style="font-size: 0.78rem;">
                        <th></th>
                        <template v-for="anio in Object.keys(datos.comparacionEstacional.data).sort()" :key="'sub-'+anio">
                          <th class="text-end text-success">Ingresos</th>
                          <th class="text-end text-danger">Egresos</th>
                          <th class="text-end">Balance</th>
                        </template>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="est in ['verano','otono','invierno','primavera']" :key="est"
                        :class="est === datos.comparacionEstacional.estacionActual ? 'table-warning fw-semibold' : ''">
                        <td>
                          <span :class="{
                            'text-warning': est === 'verano',
                            'text-success': est === 'otono',
                            'text-primary': est === 'invierno',
                            'text-info': est === 'primavera',
                          }">
                            {{ { verano: '☀️ Verano', otono: '🍂 Otoño', invierno: '❄️ Invierno', primavera: '🌸 Primavera' }[est] }}
                          </span>
                          <small v-if="est === datos.comparacionEstacional.estacionActual" class="badge bg-warning text-dark ms-1">actual</small>
                        </td>
                        <template v-for="anio in Object.keys(datos.comparacionEstacional.data).sort()" :key="'cell-'+anio+est">
                          <td class="text-end text-success" style="font-size: 0.85rem;">
                            ${{ fmt(datos.comparacionEstacional.data[anio][est]?.ingresos ?? 0) }}
                          </td>
                          <td class="text-end text-danger" style="font-size: 0.85rem;">
                            ${{ fmt(datos.comparacionEstacional.data[anio][est]?.egresos ?? 0) }}
                          </td>
                          <td class="text-end" style="font-size: 0.85rem;">
                            <span v-if="datos.comparacionEstacional.data[anio][est]"
                              class="fw-bold"
                              :class="datos.comparacionEstacional.data[anio][est].balance >= 0 ? 'text-success' : 'text-danger'">
                              ${{ fmt(datos.comparacionEstacional.data[anio][est].balance) }}
                            </span>
                            <span v-else class="text-muted">—</span>
                          </td>
                        </template>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="card-footer bg-light py-2">
                  <small class="text-muted">
                    <i class="bi bi-info-circle me-1"></i>
                    Verano: Dic–Feb · Otoño: Mar–May · Invierno: Jun–Ago · Primavera: Sep–Nov.
                    Diciembre se agrupa con el verano del año siguiente.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Top vendidos -->
        <div class="col-12 col-lg-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-bold"><i class="bi bi-trophy me-2"></i>Productos más vendidos</h5>
            </div>
            <div class="card-body">
              <div v-if="datos.topProductos.length > 0" style="height: 300px;">
                <Bar :data="chartProductos" :options="chartHorizontal" />
              </div>
              <p v-else class="text-muted text-center py-4">No hay ventas registradas</p>
            </div>
          </div>
        </div>

        <!-- Top deudores -->
        <div class="col-12 col-lg-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-white">
              <h5 class="mb-0 fw-bold"><i class="bi bi-person-exclamation me-2"></i>Clientes con más deuda</h5>
            </div>
            <div class="card-body">
              <div v-if="datos.topDeudores.length > 0" style="height: 300px;">
                <Bar :data="chartDeudores" :options="chartHorizontal" />
              </div>
              <p v-else class="text-muted text-center py-4">No hay deudas pendientes</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Productos con mayor margen de ganancia -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.productosConMargen && datos.productosConMargen.length > 0">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-percent me-2 text-success"></i>Productos con mayor margen de ganancia</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>#</th>
                  <th>Producto</th>
                  <th class="text-end">Precio compra</th>
                  <th class="text-end">Precio venta</th>
                  <th class="text-end">Ganancia unit.</th>
                  <th class="text-center">Margen %</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(p, i) in datos.productosConMargen" :key="p._id">
                  <td>{{ i + 1 }}</td>
                  <td><strong>{{ p.nombre }}</strong></td>
                  <td class="text-end text-danger">${{ fmt(p.precioCompra) }}</td>
                  <td class="text-end">${{ fmt(p.precio) }}</td>
                  <td class="text-end text-success fw-bold">${{ fmt(p.gananciaUnitaria) }}</td>
                  <td class="text-center">
                    <span class="badge" :class="p.margen >= 50 ? 'bg-success' : p.margen >= 25 ? 'bg-warning text-dark' : 'bg-secondary'">
                      {{ p.margen }}%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Historial de precios de compra -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.historialPrecios && datos.historialPrecios.length > 0">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-clock-history me-2 text-tenant"></i>Historial de precios de compra</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th class="text-center">Cantidad</th>
                  <th class="text-end">Precio compra</th>
                  <th class="text-end">Precio venta actual</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(h, i) in datos.historialPrecios" :key="i">
                  <td>
                    <small>{{ formatFecha(h.fecha) }}</small>
                  </td>
                  <td>{{ h.nombre }}</td>
                  <td class="text-center">
                    <span class="badge bg-secondary">{{ h.cantidad ?? '—' }}</span>
                  </td>
                  <td class="text-end text-danger">${{ fmt(h.precioNuevo) }}</td>
                  <td class="text-end">${{ fmt(h.precioVentaActual) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Tabla de deudores -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.topDeudores.length > 0">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-table me-2"></i>Detalle de deudas</h5>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th class="text-end">Deuda</th>
                  <th class="text-center">Cuotas pend.</th>
                  <th class="text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(c, i) in datos.topDeudores" :key="c._id">
                  <td>{{ i + 1 }}</td>
                  <td>
                    <strong>{{ c.nombre }} {{ c.apellido }}</strong>
                    <small class="text-muted d-block" v-if="c.telefono">{{ c.telefono }}</small>
                  </td>
                  <td class="text-end fw-bold text-danger">${{ fmt(c.deuda) }}</td>
                  <td class="text-center">
                    <span class="badge bg-warning text-dark">{{ c.cuotasPendientes }}</span>
                  </td>
                  <td class="text-center">
                    <router-link
                      :to="{ name: 'clienteDetalle', params: { id: c._id } }"
                      class="btn btn-sm btn-outline-primary"
                    >
                      <i class="bi bi-eye"></i>
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ═══ Flujo de Caja Proyectado ═══ -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.flujoCaja && datos.flujoCaja.length > 0">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-graph-up-arrow me-2 text-primary"></i>Flujo de Caja Proyectado (3 meses)</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Mes</th>
                  <th class="text-end">Ventas est.</th>
                  <th class="text-end">Cuotas x cobrar</th>
                  <th class="text-end text-success">Ingresos est.</th>
                  <th class="text-end text-danger">Egresos rec.</th>
                  <th class="text-end">Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="f in datos.flujoCaja" :key="f.mes">
                  <td><strong>{{ mesToNombre(f.mes) }}</strong></td>
                  <td class="text-end">${{ fmt(f.ventasEstimadas) }}</td>
                  <td class="text-end">${{ fmt(f.cuotasPorCobrar) }}</td>
                  <td class="text-end text-success fw-bold">${{ fmt(f.ingresosEstimados) }}</td>
                  <td class="text-end text-danger">${{ fmt(f.egresosRecurrentes) }}</td>
                  <td class="text-end">
                    <span class="badge fs-6 px-2" :class="f.balanceEstimado >= 0 ? 'bg-success' : 'bg-danger'">
                      ${{ fmt(f.balanceEstimado) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="card-footer bg-light py-2">
            <small class="text-muted">
              <i class="bi bi-info-circle me-1"></i>
              Ventas estimadas: promedio de los últimos 3 meses (${{ fmt(datos.resumen.promedioVentasMensual) }}/mes).
              Egresos: gastos fijos + sueldos (${{ fmt(datos.resumen.gastosRecurrentesMensuales) }}/mes).
            </small>
          </div>
        </div>
      </div>

      <!-- ═══ Rentabilidad por Cliente ═══ -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.rentabilidadClientes && datos.rentabilidadClientes.length > 0">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-person-check me-2 text-success"></i>Rentabilidad por Cliente</h5>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>#</th>
                  <th>Cliente</th>
                  <th class="text-center">Compras</th>
                  <th class="text-end">Total comprado</th>
                  <th class="text-end">Costo prod.</th>
                  <th class="text-end text-success">Ganancia</th>
                  <th class="text-center">Margen</th>
                  <th class="text-end">Deuda</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(c, i) in datos.rentabilidadClientes" :key="c._id">
                  <td>{{ i + 1 }}</td>
                  <td>
                    <router-link :to="{ name: 'clienteDetalle', params: { id: c._id } }" class="text-decoration-none">
                      <strong>{{ c.nombre }} {{ c.apellido }}</strong>
                    </router-link>
                  </td>
                  <td class="text-center"><span class="badge bg-secondary">{{ c.cantidadVentas }}</span></td>
                  <td class="text-end">${{ fmt(c.totalComprado) }}</td>
                  <td class="text-end text-danger">${{ fmt(c.totalCosto) }}</td>
                  <td class="text-end text-success fw-bold">${{ fmt(c.gananciaReal) }}</td>
                  <td class="text-center">
                    <span class="badge" :class="c.margen >= 30 ? 'bg-success' : c.margen >= 15 ? 'bg-warning text-dark' : 'bg-danger'">
                      {{ c.margen }}%
                    </span>
                  </td>
                  <td class="text-end">
                    <span v-if="c.deudaPendiente > 0" class="text-danger fw-bold">${{ fmt(c.deudaPendiente) }}</span>
                    <span v-else class="text-success"><i class="bi bi-check-circle"></i></span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- ═══ Libro de Cuentas ═══ -->
      <div class="card border-0 shadow-sm mt-4">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-0 fw-bold"><i class="bi bi-journal-bookmark me-2 text-primary"></i>Libro de Cuentas</h5>
            <small class="text-muted">Registro unificado de todos los movimientos de dinero</small>
          </div>
          <router-link to="/libro-cuentas" class="btn btn-sm btn-outline-primary">
            <i class="bi bi-arrow-right me-1"></i>Ver libro completo
          </router-link>
        </div>
        <div class="card-body" v-if="datos.balanceMensual.length > 0">
          <!-- Resumen del mes actual -->
          <div class="row g-3 mb-3">
            <div class="col-6 col-md-3">
              <div class="border rounded p-3 text-center">
                <div class="text-muted small mb-1">Ingresos del mes</div>
                <div class="fw-bold text-success fs-5">${{ fmt(datos.balanceMensual[datos.balanceMensual.length-1]?.ingresos ?? 0) }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="border rounded p-3 text-center">
                <div class="text-muted small mb-1">Egresos del mes</div>
                <div class="fw-bold text-danger fs-5">${{ fmt(datos.balanceMensual[datos.balanceMensual.length-1]?.egresos ?? 0) }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="border rounded p-3 text-center" :class="(datos.balanceMensual[datos.balanceMensual.length-1]?.ingresos - datos.balanceMensual[datos.balanceMensual.length-1]?.egresos) >= 0 ? 'border-success' : 'border-danger'">
                <div class="text-muted small mb-1">Balance neto</div>
                <div class="fw-bold fs-5" :class="(datos.balanceMensual[datos.balanceMensual.length-1]?.ingresos - datos.balanceMensual[datos.balanceMensual.length-1]?.egresos) >= 0 ? 'text-success' : 'text-danger'">
                  ${{ fmt((datos.balanceMensual[datos.balanceMensual.length-1]?.ingresos ?? 0) - (datos.balanceMensual[datos.balanceMensual.length-1]?.egresos ?? 0)) }}
                </div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="border rounded p-3 text-center">
                <div class="text-muted small mb-1">Deuda pendiente</div>
                <div class="fw-bold text-danger fs-5">${{ fmt(datos.resumen.deudaTotal) }}</div>
              </div>
            </div>
          </div>
          <div class="alert alert-light py-2 px-3 mb-0" style="font-size:0.82rem;">
            <i class="bi bi-info-circle me-2 text-info"></i>
            El <strong>Libro de Cuentas</strong> registra <em>todos</em> los movimientos de dinero del negocio: ventas cobradas, cuotas cobradas, pagos a proveedores, gastos fijos y pagos de MercadoPago — es el equivalente al "libro mayor" contable.
            <router-link to="/libro-cuentas" class="ms-1">Ver todos los asientos →</router-link>
          </div>
        </div>
        <div class="card-body text-center text-muted py-4" v-else>
          <i class="bi bi-journal-x display-4 d-block mb-2 opacity-50"></i>
          Sin movimientos registrados aún
        </div>
      </div>

      <!-- ═══ Recuperación de Inversión (Payback) ═══ -->
      <div class="card border-0 shadow-sm mt-4" v-if="datos.metricas">
        <div class="card-header bg-white">
          <h5 class="mb-0 fw-bold"><i class="bi bi-clock-history me-2 text-warning"></i>Recuperación de Inversión</h5>
          <small class="text-muted">¿En cuánto tiempo recuperás el capital invertido en stock?</small>
        </div>
        <div class="card-body">
          <div class="row g-3 align-items-center">
            <div class="col-12 col-md-4">
              <div class="border rounded p-3 text-center">
                <div class="text-muted small mb-1"><i class="bi bi-boxes me-1"></i>Capital en stock</div>
                <div class="fw-bold fs-5 text-primary">${{ fmt(datos.metricas.roi.valorInventario) }}</div>
                <small class="text-muted">a precio de compra</small>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="border rounded p-3 text-center">
                <div class="text-muted small mb-1"><i class="bi bi-currency-dollar me-1"></i>Ganancia mensual prom.</div>
                <div class="fw-bold fs-5 text-success">
                  ${{ fmt(Math.max(0, datos.resumen.promedioVentasMensual * datos.metricas.margenBruto.margenPorcentaje / 100 - datos.resumen.gastosRecurrentesMensuales)) }}
                </div>
                <small class="text-muted">ingresos × margen − gastos fijos</small>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="border rounded p-3 text-center" :class="paybackMeses !== null && paybackMeses <= 12 ? 'border-success' : 'border-warning'">
                <div class="text-muted small mb-1"><i class="bi bi-calendar-check me-1"></i>Payback estimado</div>
                <div v-if="paybackMeses !== null && paybackMeses > 0" class="fw-bold fs-4"
                  :class="paybackMeses <= 12 ? 'text-success' : paybackMeses <= 24 ? 'text-warning' : 'text-danger'">
                  {{ paybackMeses < 1 ? '&lt;1 mes' : paybackMeses <= 11 ? paybackMeses + ' meses' : (paybackMeses / 12).toFixed(1) + ' años' }}
                </div>
                <div v-else class="text-muted">Sin datos suficientes</div>
                <div class="mt-1">
                  <span class="badge" :class="paybackMeses !== null && paybackMeses <= 12 ? 'bg-success' : paybackMeses !== null && paybackMeses <= 24 ? 'bg-warning text-dark' : 'bg-danger'">
                    {{ paybackMeses !== null && paybackMeses <= 12 ? 'Excelente' : paybackMeses !== null && paybackMeses <= 24 ? 'Aceptable' : 'Alto' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="alert alert-light py-2 px-3 mt-3 mb-0" style="font-size:0.82rem;">
            <i class="bi bi-info-circle me-2 text-info"></i>
            <strong>¿Qué es el payback?</strong> Es el tiempo estimado para recuperar todo el capital invertido en mercadería, al ritmo actual de ganancia neta mensual (ventas × margen − gastos fijos). Un payback menor a 12 meses es excelente para un negocio minorista.
          </div>
        </div>
      </div>

      </div><!-- /tab avanzado -->
    </template>

    <!-- =========================
         Movimientos de stock recientes (solo tab básico)
    ========================= -->
    <template v-if="tabActiva === 'basico'">
    <div class="row g-3 mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm mt-4">
          <div class="card-header bg-white d-flex flex-column flex-md-row gap-2 justify-content-between align-items-start align-items-md-center">
            <h5 class="mb-0 fw-bold"><i class="bi bi-arrow-left-right me-2 text-tenant"></i>Movimientos de stock recientes</h5>
            <!-- Filtro de dias -->
            <div class="d-flex gap-1 flex-wrap">
              <button
                v-for="d in [7, 14, 30, 60]"
                :key="d"
                @click="cambiarDias(d)"
                :class="diasMovimientos === d ? 'btn btn-sm active-tenant' : 'btn btn-sm btn-outline-secondary'"
              >
                {{ d }} días
              </button>
            </div>
          </div>

          <!-- Aclaración de signos -->
          <div class="card-body pb-0 pt-3">
            <div class="alert alert-light border py-2 mb-3 d-flex gap-3 flex-wrap">
              <span><span class="badge bg-danger me-1">&minus;</span> Valor negativo = se <strong>vendio</strong> ese producto (salio del stock)</span>
              <span><span class="badge bg-success me-1">&plus;</span> Valor positivo = se <strong>restockeo</strong> ese producto (entro al stock)</span>
            </div>
          </div>

          <!-- Spinner -->
          <div v-if="cargandoMovimientos" class="text-center py-4">
            <div class="spinner-border spinner-border-sm spinner-tenant"></div>
            <span class="ms-2 text-muted small">Cargando movimientos...</span>
          </div>

          <!-- Tabla -->
          <div v-else-if="movimientos.length > 0" class="card-body pt-0">
            <div class="table-responsive">
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Fecha</th>
                    <th>Producto</th>
                    <th class="text-center">Cambio en stock</th>
                    <th class="text-center">Stock anterior</th>
                    <th class="text-center">Stock nuevo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="m in movimientos" :key="m._id">
                    <td><small class="text-muted">{{ formatFecha(m.date) }}</small></td>
                    <td>
                      <strong>{{ m.productId?.nombre || m.productId?.nombre || '-' }}</strong>
                      <small v-if="m.productId?.descripcion" class="text-muted d-block">{{ m.productId.descripcion }}</small>
                    </td>
                    <td class="text-center">
                      <span
                        class="badge rounded-pill fs-6 px-3"
                        :class="m.difference < 0 ? 'bg-danger' : 'bg-success'"
                      >
                        {{ m.difference > 0 ? '+' : '' }}{{ m.difference }}
                      </span>
                    </td>
                    <td class="text-center text-muted">{{ m.previousStock }}</td>
                    <td class="text-center">{{ m.newStock }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-else class="card-body text-center text-muted py-4">
            <i class="bi bi-inbox me-2"></i>No hay movimientos en los últimos {{ diasMovimientos }} días
          </div>
        </div>
      </div>
    </div>
    </template><!-- /movimientos basico -->

    <!-- ═══ Modal Ajuste Masivo de Precios ═══ -->
    <teleport to="body">
      <div v-if="modalAjuste" class="modal-backdrop-ajuste" @click.self="modalAjuste = false">
        <div class="modal-ajuste-content shadow-lg">
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center" style="background: #ff6f00; color: white; border-radius: 12px 12px 0 0;">
            <h6 class="mb-0 fw-bold"><i class="bi bi-gear me-2"></i>Ajuste Masivo de Precios</h6>
            <button type="button" class="btn-close btn-close-white btn-close-sm" @click="modalAjuste = false"></button>
          </div>
          <div class="p-3">
            <p class="small text-muted mb-3">
              Ajustá todos los precios con un porcentaje. Se registra en el historial de precios.
            </p>
            <div v-if="inflacion && inflacion.ultimoMes" class="alert alert-warning py-2 mb-3">
              <i class="bi bi-info-circle me-1"></i>
              Inflación último mes: <strong>{{ inflacion.ultimoMes.valor }}%</strong> —
              Interanual: <strong>{{ inflacion.interanual }}%</strong>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Porcentaje de ajuste *</label>
              <div class="input-group">
                <input v-model.number="ajustePorcentaje" type="number" step="0.1" class="form-control" placeholder="Ej: 3.5" />
                <span class="input-group-text">%</span>
              </div>
              <div class="d-flex gap-1 mt-2">
                <button v-if="inflacion?.ultimoMes" @click="ajustePorcentaje = inflacion.ultimoMes.valor" class="btn btn-sm btn-outline-warning">
                  {{ inflacion.ultimoMes.valor }}% (último mes)
                </button>
                <button @click="ajustePorcentaje = 5" class="btn btn-sm btn-outline-secondary">5%</button>
                <button @click="ajustePorcentaje = 10" class="btn btn-sm btn-outline-secondary">10%</button>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold">Aplicar a</label>
              <select v-model="ajusteCampo" class="form-select form-select-sm">
                <option value="venta">Solo precio de venta</option>
                <option value="compra">Solo precio de compra</option>
                <option value="ambos">Ambos precios</option>
              </select>
            </div>
            <!-- Advertencia: ajuste duplicado en el mes -->
            <div v-if="ajusteResultado?.advertencia" class="alert alert-warning py-2 mt-2">
              <i class="bi bi-exclamation-triangle me-1"></i>{{ ajusteResultado.advertencia }}
            </div>
            <!-- Resultado -->
            <div v-if="ajusteResultado && !ajusteResultado.error" class="alert alert-success py-2">
              <i class="bi bi-check-circle me-1"></i>{{ ajusteResultado.mensaje }}
            </div>
            <div v-if="ajusteResultado?.error" class="alert alert-danger py-2">
              <i class="bi bi-exclamation-triangle me-1"></i>{{ ajusteResultado.error }}
            </div>
          </div>
          <div class="p-3 border-top d-flex justify-content-end gap-2">
            <button class="btn btn-light btn-sm" @click="modalAjuste = false; ajusteResultado = null">Cerrar</button>
            <button class="btn btn-warning btn-sm fw-bold" :disabled="ajustando || !ajustePorcentaje" @click="ejecutarAjuste">
              <span v-if="ajustando" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2-circle me-1"></i>
              Aplicar ajuste
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { obtenerEstadisticas, obtenerDolar, obtenerInflacion, ajustarPrecios } from '@/services/estadisticaService';
import api from '@/services/api';
import appSpinner from '@/components/appSpinner.vue';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'vue-chartjs';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default {
  name: 'EstadisticasView',
  components: { appSpinner, Bar },

  setup() {
    const datos = ref(null);
    const tabActiva = ref('basico');
    const cargando = ref(false);
    const error = ref('');

    // Filtro de rango de meses
    const hoyDate = new Date();
    const mesActual = `${hoyDate.getFullYear()}-${String(hoyDate.getMonth() + 1).padStart(2, '0')}`;
    const hace5Meses = new Date(hoyDate); hace5Meses.setMonth(hace5Meses.getMonth() - 5);
    const filtroDesde = ref(`${hace5Meses.getFullYear()}-${String(hace5Meses.getMonth() + 1).padStart(2, '0')}`);
    const filtroHasta = ref(mesActual);
    const maxMes = mesActual;

    // Movimientos recientes
    const movimientos = ref([]);
    const diasMovimientos = ref(7);
    const cargandoMovimientos = ref(false);

    // Dólar e Inflación
    const dolar = ref(null);
    const inflacion = ref(null);
    const dolarBlue = computed(() => {
      if (!dolar.value) return null;
      const blue = dolar.value.find(d => d.casa === 'blue');
      return blue ? blue.venta : null;
    });
    const toUSD = (ars) => {
      if (!dolarBlue.value || !ars) return null;
      return Math.round((ars / dolarBlue.value) * 100) / 100;
    };

    // Payback: meses para recuperar capital en stock con ganancia neta mensual
    const paybackMeses = computed(() => {
      if (!datos.value?.metricas) return null;
      const capital = datos.value.metricas.roi.valorInventario;
      const margen = datos.value.metricas.margenBruto.margenPorcentaje / 100;
      const ventasMensual = datos.value.resumen.promedioVentasMensual;
      const gastosFijos = datos.value.resumen.gastosRecurrentesMensuales;
      const gananciaNeta = ventasMensual * margen - gastosFijos;
      if (!capital || gananciaNeta <= 0) return null;
      return Math.round(capital / gananciaNeta);
    });

    // Ajuste masivo de precios
    const modalAjuste = ref(false);
    const ajustePorcentaje = ref(null);
    const ajusteCampo = ref('venta');
    const ajustando = ref(false);
    const ajusteResultado = ref(null);

    // Banner recordatorio de ajuste de precios
    const mostrarBannerAjuste = ref(false);
    const diasDesdeUltimoAjuste = ref(0);

    const verificarUltimoAjuste = () => {
      const ultimo = localStorage.getItem('ultimoAjustePrecios');
      if (!ultimo) {
        mostrarBannerAjuste.value = false;
        return;
      }
      const dias = Math.floor((Date.now() - new Date(ultimo).getTime()) / 86400000);
      diasDesdeUltimoAjuste.value = dias;
      mostrarBannerAjuste.value = dias >= 30;
    };

    const guardarFechaAjuste = () => {
      localStorage.setItem('ultimoAjustePrecios', new Date().toISOString());
      mostrarBannerAjuste.value = false;
    };

    const cargarMovimientos = async (dias) => {
      cargandoMovimientos.value = true;
      try {
        const { data } = await api.get('/Movimientos/movimientos', {
          params: { page: 1, limit: 50, dias },
        });
        movimientos.value = data.movimientos || [];
      } catch (e) {
        console.error('Error al cargar movimientos:', e);
      } finally {
        cargandoMovimientos.value = false;
      }
    };

    const cambiarDias = (dias) => {
      diasMovimientos.value = dias;
      cargarMovimientos(dias);
    };

    const cargarDatos = async (mostrarSpinner = true) => {
      if (mostrarSpinner) cargando.value = true;
      error.value = '';
      try {
        const params = {};
        if (filtroDesde.value) params.desde = filtroDesde.value;
        if (filtroHasta.value) params.hasta = filtroHasta.value;
        const { data } = await obtenerEstadisticas(params);
        datos.value = data;
      } catch (err) {
        error.value = 'No se pudieron cargar las estadísticas.';
        console.error(err);
      } finally {
        cargando.value = false;
      }
    };

    const fmt = (n) =>
      Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });

    const formatFecha = (fecha) =>
      new Date(fecha).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

    const mesToNombre = (mesKey) => {
      const [anio, mes] = mesKey.split('-');
      const nombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      return `${nombres[parseInt(mes) - 1]} ${anio}`;
    };

    // Chart: Balance mensual (ingresos vs egresos)
    const chartBalance = computed(() => {
      if (!datos.value) return { labels: [], datasets: [] };
      const b = datos.value.balanceMensual;
      return {
        labels: b.map((m) => mesToNombre(m.mes)),
        datasets: [
          {
            label: 'Ingresos',
            data: b.map((m) => m.ingresos),
            backgroundColor: 'rgba(46, 125, 50, 0.7)',
            borderRadius: 4,
          },
          {
            label: 'Egresos (compras)',
            data: b.map((m) => m.egresos),
            backgroundColor: 'rgba(198, 40, 40, 0.7)',
            borderRadius: 4,
          },
        ],
      };
    });

    // Chart: Productos mas vendidos
    const chartProductos = computed(() => {
      if (!datos.value) return { labels: [], datasets: [] };
      const p = datos.value.topProductos.slice(0, 8);
      return {
        labels: p.map((pr) => truncar(pr.nombre, 20)),
        datasets: [
          {
            label: 'Unidades vendidas',
            data: p.map((pr) => pr.cantidadVendida),
            backgroundColor: 'rgba(255, 143, 0, 0.7)',
            borderRadius: 4,
          },
        ],
      };
    });

    // Chart: Top deudores
    const chartDeudores = computed(() => {
      if (!datos.value) return { labels: [], datasets: [] };
      const d = datos.value.topDeudores.slice(0, 8);
      return {
        labels: d.map((c) => `${c.nombre} ${c.apellido}`.trim()),
        datasets: [
          {
            label: 'Deuda ($)',
            data: d.map((c) => c.deuda),
            backgroundColor: 'rgba(198, 40, 40, 0.7)',
            borderRadius: 4,
          },
        ],
      };
    });

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (val) => '$' + Number(val).toLocaleString('es-AR'),
          },
        },
      },
    };

    const chartHorizontal = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: { beginAtZero: true },
      },
    };

    const truncar = (str, max) =>
      str && str.length > max ? str.substring(0, max) + '...' : str;

    const nombreEstacion = (est) => ({
      verano: 'Verano', otono: 'Otoño', invierno: 'Invierno', primavera: 'Primavera',
    }[est] || est);

    onMounted(() => {
      cargarDatos(true);
      cargarMovimientos(diasMovimientos.value);
      verificarUltimoAjuste();
      // Cargar dólar e inflación en paralelo
      obtenerDolar().then(r => { dolar.value = r.data; }).catch(() => {});
      obtenerInflacion().then(r => { inflacion.value = r.data; }).catch(() => {});
    });

    const ejecutarAjuste = async () => {
      if (!ajustePorcentaje.value || ajustePorcentaje.value === 0) return;
      ajustando.value = true;
      ajusteResultado.value = null;
      try {
        const { data } = await ajustarPrecios({
          porcentaje: ajustePorcentaje.value,
          campo: ajusteCampo.value,
        });
        ajusteResultado.value = data;
        guardarFechaAjuste();
        // Recargar estadísticas
        cargarDatos(false);
      } catch (err) {
        ajusteResultado.value = { error: err.response?.data?.error || err.message };
      } finally {
        ajustando.value = false;
      }
    };

    return {
      tabActiva,
      datos, cargando, error,
      movimientos, diasMovimientos, cargandoMovimientos,
      cargarDatos, cambiarDias,
      filtroDesde, filtroHasta, maxMes,
      fmt, formatFecha, mesToNombre,
      chartBalance, chartProductos, chartDeudores,
      chartOptions, chartHorizontal,
      dolar, inflacion, dolarBlue, toUSD,
      paybackMeses,
      modalAjuste, ajustePorcentaje, ajusteCampo, ajustando, ajusteResultado, ejecutarAjuste,
      mostrarBannerAjuste, diasDesdeUltimoAjuste,
      nombreEstacion,
    };
  },
};
</script>

<style scoped>
.modal-backdrop-ajuste {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal-ajuste-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 480px;
  overflow: hidden;
}
</style>
