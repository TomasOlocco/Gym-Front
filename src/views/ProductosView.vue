<template>
  <div class="container mt-4">
    <!-- Header con titulo y acciones -->
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
      <div class="d-flex align-items-center gap-3">
        <router-link to="/categorias" class="btn btn-outline-secondary btn-sm" title="Volver a categorías">
          <i class="bi bi-arrow-left me-1"></i>Categorías
        </router-link>
        <h1 class="display-6 text-primary fw-bold mb-0">
          <span class="text-dark">{{ nombreCategoria }}</span>
        </h1>
      </div>

      <div v-if="auth.esAdmin.value" class="d-flex flex-wrap gap-2">
        <button @click="toggleAgregarProducto" class="btn btn-outline-dark shadow-sm">
          <i class="bi bi-plus-circle me-2"></i>Agregar Producto
        </button>
        <button @click="toggleEditarPrecioGlobal" class="btn btn-outline-dark shadow-sm">
          <i class="bi bi-pencil-square me-2"></i>Editar Precios
        </button>
        <ImprimirEtiqueta
          v-if="productos.length > 0"
          :tipo="tenant.features?.variantes ? 'tag_prenda' : 'precio'"
          :categoriaId="categoriaId"
          variant="outline-dark"
          class="shadow-sm"
        >
          <i class="bi bi-tags me-1"></i>Imprimir etiquetas
        </ImprimirEtiqueta>

      </div>
    </div>

    <!-- Spinner de carga -->
    <Spinner v-if="cargando">Cargando productos...</Spinner>

    <!-- Resultado de escaneo -->
    <div v-if="productoDestacado" class="alert mb-3 d-flex justify-content-between align-items-center"
      :class="productoDestacado.encontrado ? 'alert-success' : 'alert-warning'">
      <div>
        <i :class="['bi me-2', productoDestacado.encontrado ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill']"></i>
        <template v-if="productoDestacado.encontrado">
          Producto encontrado: <strong>{{ productoDestacado.nombre }}</strong> — Stock: {{ productoDestacado.stock }} — ${{ productoDestacado.precio }}
        </template>
        <template v-else>
          No existe un producto con código <strong>{{ productoDestacado.codigo }}</strong>. Se abrió el formulario para crearlo.
        </template>
      </div>
      <button @click="productoDestacado = null" class="btn-close ms-2"></button>
    </div>

    <!-- Lista de productos -->
    <div v-else>
      <!-- Mensaje cuando no hay productos -->
      <div v-if="productos.length === 0 && !cargando" class="text-center py-5">
        <i class="bi bi-box-seam display-1 text-muted d-block mb-3"></i>
        <h4 class="text-muted">No hay productos registrados en esta categoría</h4>
        <p class="text-muted">Usá el botón "Agregar Producto" para cargar el primer producto.</p>
      </div>

      <!-- Grid de productos -->
      <div v-else>
        <!-- Filtros variantes (solo para ropa / cuando hay variantes) -->
        <div v-if="tieneVariantes" class="mb-3 d-flex flex-wrap align-items-center gap-2">
          <div class="d-flex flex-wrap gap-1 align-items-center">
            <small class="text-muted me-1 fw-semibold">Talle:</small>
            <button v-for="t in tallesDisponibles" :key="'t-'+t"
              @click="filtroTalle = filtroTalle === t ? '' : t"
              class="btn btn-sm py-0 px-2"
              :class="filtroTalle === t ? 'btn-dark' : 'btn-outline-secondary'"
              style="font-size:0.75rem;">{{ t }}</button>
          </div>
          <div class="d-flex flex-wrap gap-1 align-items-center">
            <small class="text-muted me-1 fw-semibold">Color:</small>
            <button v-for="c in coloresDisponibles" :key="'c-'+c"
              @click="filtroColor = filtroColor === c ? '' : c"
              class="btn btn-sm py-0 px-2"
              :class="filtroColor === c ? 'btn-dark' : 'btn-outline-secondary'"
              style="font-size:0.75rem;">{{ c }}</button>
          </div>
          <div v-if="generosDisponibles.length > 1" class="d-flex flex-wrap gap-1 align-items-center">
            <small class="text-muted me-1 fw-semibold">Género:</small>
            <button v-for="g in generosDisponibles" :key="'g-'+g"
              @click="filtroGenero = filtroGenero === g ? '' : g"
              class="btn btn-sm py-0 px-2"
              :class="filtroGenero === g ? 'btn-dark' : 'btn-outline-secondary'"
              style="font-size:0.75rem;">
              {{ { femenino: 'Femenino', masculino: 'Masculino', bebe: 'Bebé', unisex: 'Unisex' }[g] || g }}
            </button>
          </div>
          <button v-if="filtroTalle || filtroColor || filtroGenero"
            @click="filtroTalle=''; filtroColor=''; filtroGenero=''"
            class="btn btn-sm btn-link text-danger p-0">
            <i class="bi bi-x-circle me-1"></i>Limpiar
          </button>
          <small v-if="filtroTalle || filtroColor || filtroGenero" class="text-muted">
            {{ productosFiltrados.length }}/{{ productos.length }} productos
          </small>
        </div>

        <div class="product-grid">
          <div v-for="producto in productosFiltrados" :key="producto._id"
            class="product-card"
            :class="productoDestacado?.encontrado && productoDestacado?.id === producto._id ? 'product-card-highlighted' : ''"
            :ref="productoDestacado?.id === producto._id ? 'filaDestacada' : null">

            <!-- Modo edición inline -->
            <template v-if="producto.editando">
              <div class="product-card-edit">
                <div class="row g-2 mb-2">
                  <div class="col-12 col-sm-6">
                    <input v-model="producto.nombre" class="form-control form-control-sm" placeholder="Nombre" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <input v-model="producto.descripcion" class="form-control form-control-sm" placeholder="Descripción" />
                  </div>
                  <div v-if="auth.esAdmin.value" class="col-6 col-sm-4">
                    <div class="input-group input-group-sm">
                      <span class="input-group-text text-danger">$C</span>
                      <input v-model.number="producto.precioCompra" type="number" class="form-control" placeholder="Costo" />
                    </div>
                  </div>
                  <div v-if="auth.esAdmin.value" class="col-6 col-sm-4">
                    <div class="input-group input-group-sm">
                      <span class="input-group-text text-success">$V</span>
                      <input v-model.number="producto.precio" type="number" class="form-control" />
                    </div>
                  </div>
                  <div v-if="auth.esAdmin.value" class="col-12 col-sm-4">
                    <select v-model="producto.categoriaId" class="form-select form-select-sm">
                      <option v-for="cat in todasCategorias" :key="cat._id" :value="cat._id">{{ cat.nombre }}</option>
                    </select>
                  </div>
                  <div class="col-12 col-sm-8">
                    <div class="input-group input-group-sm">
                      <span class="input-group-text"><i class="bi bi-upc"></i></span>
                      <input v-model="producto.codigoBarras" type="text" class="form-control" placeholder="Código de barras" />
                      <BarcodeScanner
                        btn-text=""
                        btn-class="btn-sm btn-outline-secondary"
                        title="Escanear código"
                        @detected="(code) => { producto.codigoBarras = code }"
                      />
                    </div>
                  </div>
                </div>
                <div class="d-flex justify-content-end gap-2">
                  <button @click="cancelarEdicion(producto)" class="btn btn-sm btn-outline-danger">
                    <i class="bi bi-x me-1"></i>Cancelar
                  </button>
                  <button @click="guardarEdicion(producto)" class="btn btn-sm btn-primary">
                    <i class="bi bi-check me-1"></i>Guardar
                  </button>
                </div>
              </div>
            </template>

            <!-- Modo visualización -->
            <template v-else>
              <div class="product-card-body">
                <!-- Columna izquierda: nombre, descripción, badges -->
                <div class="product-info">
                  <h6 class="product-name mb-1">{{ producto.nombre }}</h6>
                  <p v-if="producto.descripcion" class="product-desc text-muted mb-1">{{ producto.descripcion }}</p>
                  <div class="product-badges">
                    <span v-if="producto.perecedero" class="badge bg-warning text-dark me-1" style="font-size: 0.65rem;">
                      <i class="bi bi-calendar-x me-1"></i>Perecedero
                    </span>
                    <span v-if="producto.esFraccionable" class="badge bg-info text-dark me-1" style="font-size: 0.65rem;">
                      <i class="bi bi-droplet me-1"></i>{{ producto.unidadMedida || 'Fraccionable' }}
                    </span>
                    <small v-if="producto.fechaVencimiento" class="d-inline-block"
                      :class="esVencido(producto.fechaVencimiento) ? 'text-danger fw-bold' : esPorVencer(producto.fechaVencimiento) ? 'text-warning' : 'text-muted'">
                      <i class="bi bi-calendar3 me-1"></i>{{ formatFechaCorta(producto.fechaVencimiento) }}
                    </small>
                  </div>
                  <!-- Variantes -->
                  <div v-if="producto.variantes && producto.variantes.length > 0" class="mt-1">
                    <span v-for="v in producto.variantes.slice(0, 3)" :key="v.id"
                      class="badge bg-light text-dark border me-1" style="font-size: 0.6rem;">
                      {{ [v.talle, v.color].filter(Boolean).join(' / ') }}
                      <small class="text-muted">({{ v.stock }})</small>
                    </span>
                    <span v-if="producto.variantes.length > 3" class="badge bg-secondary" style="font-size: 0.6rem;">
                      +{{ producto.variantes.length - 3 }} más
                    </span>
                  </div>
                </div>

                <!-- Columna derecha: precios + stock -->
                <div class="product-meta">
                  <div v-if="auth.esAdmin.value" class="product-prices text-end mb-1">
                    <div class="product-price">${{ producto.precio }}</div>
                    <small class="text-danger d-block" style="font-size: 0.7rem;">
                      Costo: ${{ producto.precioCompra != null ? producto.precioCompra : '—' }}
                    </small>
                    <span v-if="producto.precioCompra && producto.precio" class="badge" :class="((producto.precio - producto.precioCompra) / producto.precioCompra * 100) >= 30 ? 'bg-success' : 'bg-warning text-dark'" style="font-size: 0.65rem;">
                      {{ Math.round((producto.precio - producto.precioCompra) / producto.precioCompra * 100) }}% margen
                    </span>
                  </div>
                  <div class="text-end">
                    <span class="badge stock-badge" :class="producto.stock <= umbralStock ? 'bg-danger' : producto.stock <= 5 ? 'bg-warning text-dark' : 'bg-success'">
                      <i class="bi bi-box-seam me-1"></i>{{ producto.stock }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Acciones -->
              <div v-if="auth.esAdmin.value" class="product-card-actions">
                <div class="d-flex gap-1 flex-wrap">
                  <button v-if="producto.perecedero" @click="abrirMerma(producto)" class="btn btn-sm btn-outline-warning"
                    :disabled="producto.stock <= 0" title="Registrar merma">
                    <i class="bi bi-trash3"></i>
                  </button>
                  <button @click="editarProducto(producto)" class="btn btn-sm btn-outline-secondary" title="Editar">
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button v-if="producto.variantes && moduloActivo('variantes')" @click="abrirVariantes(producto)" class="btn btn-sm btn-outline-info" title="Variantes">
                    <i class="bi bi-grid-3x3"></i>
                  </button>
                  <button v-if="producto.perecedero" @click="abrirLotes(producto)" class="btn btn-sm btn-outline-warning" title="Ver lotes">
                    <i class="bi bi-calendar-range"></i>
                  </button>
                  <template v-if="!producto.codigoBarras">
                    <BarcodeScanner
                      btn-text=""
                      btn-class="btn-sm btn-outline-secondary"
                      title="Asignar código de barras"
                      @detected="(code) => asignarCodigoBarras(producto, code)"
                    />
                  </template>
                  <ImprimirEtiqueta v-else :tipo="tenant.features?.variantes ? 'tag_prenda' : 'precio'" :ids="[producto._id]" size="sm" title="Imprimir etiqueta" />
                  <button @click="solicitarEliminacion(producto)" class="btn btn-sm btn-outline-danger" title="Eliminar">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- Paginacion -->
        <nav v-if="productos.length > 0" class="d-flex justify-content-center my-4">
          <b-pagination
            v-model="page"
            :total-rows="total"
            :per-page="limit"
            @update:model-value="cargarProductos"
          />
        </nav>
      </div>
    </div>

    <!-- Panel inferior: Vender producto -->
    <div v-if="mostrarVenta" class="fixed-bottom bg-white border-top shadow-lg">
      <div class="container py-3">
        <div class="row justify-content-center">
          <div class="col-12 col-md-8 col-lg-6">

            <!-- Encabezado -->
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 class="fw-bold mb-0 text-success">
                  <i class="bi bi-cart-dash me-2"></i>Vender
                </h5>
                <small class="text-muted">{{ productoVendiendo?.nombre }}</small>
              </div>
              <div class="d-flex align-items-center gap-3">
                <span class="badge bg-secondary rounded-pill fs-6">
                  <i class="bi bi-boxes me-1"></i>Stock: {{ productoVendiendo?.stock }}
                </span>
                <button @click="cancelarVenta" class="btn btn-link text-danger fs-4 p-0" title="Cerrar">
                  <i class="bi bi-x-circle"></i>
                </button>
              </div>
            </div>

            <!-- Formulario en una fila -->
            <div class="row g-3 align-items-end">
              <div class="col-12 col-sm-4">
                <label class="form-label fw-semibold small">Cantidad</label>
                <input
                  v-model.number="cantidadVenta"
                  type="number"
                  class="form-control form-control-lg"
                  min="1"
                  :max="productoVendiendo?.stock"
                />
                <div v-if="cantidadVenta > productoVendiendo?.stock" class="text-danger small mt-1">
                  Stock insuficiente
                </div>
              </div>
              <div class="col-12 col-sm-4">
                <label class="form-label fw-semibold small">Precio unitario</label>
                <div class="input-group input-group-lg">
                  <span class="input-group-text">$</span>
                  <input v-model.number="precioVenta" type="number" class="form-control" min="0" step="0.01" />
                </div>
              </div>
              <div class="col-12 col-sm-4">
                <label class="form-label fw-semibold small">Pago</label>
                <div class="d-flex gap-2">
                  <div @click="tipoPago = 'efectivo'" :class="['flex-fill rounded border-2 border text-center p-2', tipoPago === 'efectivo' ? 'border-success bg-success bg-opacity-10' : 'border-light bg-light']" style="cursor:pointer;">
                    <i class="bi bi-cash-coin d-block" :class="tipoPago === 'efectivo' ? 'text-success' : 'text-muted'"></i>
                    <small :class="tipoPago === 'efectivo' ? 'text-success fw-bold' : 'text-muted'">Efectivo</small>
                  </div>
                  <div @click="tipoPago = 'tarjeta'" :class="['flex-fill rounded border-2 border text-center p-2', tipoPago === 'tarjeta' ? 'border-primary bg-primary bg-opacity-10' : 'border-light bg-light']" style="cursor:pointer;">
                    <i class="bi bi-credit-card d-block" :class="tipoPago === 'tarjeta' ? 'text-primary' : 'text-muted'"></i>
                    <small :class="tipoPago === 'tarjeta' ? 'text-primary fw-bold' : 'text-muted'">Tarjeta</small>
                  </div>
                </div>
              </div>
              <div class="col-12 col-sm-4">
                <label class="form-label fw-semibold small text-muted">Total</label>
                <div class="rounded border p-2 text-center bg-success bg-opacity-10 border-success" style="min-height: 50px;">
                  <span class="fs-4 fw-bold text-success">${{ totalVenta }}</span>
                </div>
              </div>
            </div>

            <!-- Boton confirmar -->
            <div class="d-flex justify-content-end mt-3">
              <button
                @click="confirmarVenta"
                :class="['btn btn-lg px-5', tipoPago === 'tarjeta' ? 'btn-primary' : 'btn-success']"
                :disabled="cantidadVenta < 1 || cantidadVenta > productoVendiendo?.stock || vendiendo"
              >
                <span v-if="vendiendo" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="bi bi-check2-circle me-2"></i>
                Confirmar venta
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Panel: Agregar Producto (REDISEÑADO) -->
    <div v-if="mostrarAgregarProducto" class="fixed-bottom bg-white border-top shadow-lg" style="max-height: 90vh; overflow-y: auto;">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-12 col-md-10 col-lg-8">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="mb-0 text-primary fw-bold">
                <i class="bi bi-plus-circle-fill me-2"></i>Nuevo Producto
              </h3>
              <button @click="cancelarAgregarProducto" class="btn btn-link text-danger fs-4" title="Cerrar">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>

            <!-- ═══ SECCIÓN 1: Datos básicos ═══ -->
            <div class="form-section mb-3">
              <div class="form-section-title">
                <i class="bi bi-tag-fill me-2"></i>Datos básicos
              </div>
              <div class="row g-3 p-3">
                <div class="col-12 col-md-6">
                  <div class="form-floating">
                    <input v-model="nuevoProducto.nombre" type="text" class="form-control" placeholder="Nombre" />
                    <label>Marca del producto</label>
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <div class="form-floating">
                    <input v-model="nuevoProducto.descripcion" type="text" class="form-control" placeholder="Descripcion" />
                    <label>Descripción</label>
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <div class="form-floating">
                    <input v-model="nuevoProducto.codigoBarras" type="text" class="form-control" placeholder="Código" />
                    <label>Código de barras (opcional)</label>
                  </div>
                  <div class="mt-2">
                    <BarcodeScanner
                      btn-text="📷 Escanear código de barras"
                      btn-class="btn-outline-primary w-100 py-2 fw-semibold"
                      @detected="onBarcodeDetectedRegistro"
                    />
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <div class="form-floating">
                    <input v-model.number="nuevoProducto.stock" type="number" class="form-control" :placeholder="ventaPorPeso ? 'Stock (kg)' : 'Stock'" min="0" step="any" />
                    <label>{{ ventaPorPeso ? 'Stock (kg)' : 'Stock (unidades)' }}</label>
                  </div>
                </div>
              </div>
            </div>

            <!-- ═══ SECCIÓN 2: Características y Precios ═══ -->
            <div class="form-section mb-3">
              <div class="form-section-title">
                <i class="bi bi-sliders me-2"></i>Configuración de Precios y Modalidad
              </div>
              
              <div class="p-3 border-bottom bg-light">
                <label class="form-label fw-semibold mb-3">Activar opciones según corresponda:</label>
                <div class="d-flex flex-wrap gap-3">
                  <div class="form-check form-switch p-0 d-flex align-items-center bg-white border rounded px-3 py-2 shadow-sm">
                    <input class="form-check-input ms-0 me-2 mt-0" type="checkbox" v-model="compraMayorista" id="checkMayorista">
                    <label class="form-check-label text-dark fw-medium" style="font-size:0.9rem;" for="checkMayorista">
                      <i class="bi bi-box-seam text-primary me-1"></i>Compra Mayorista (Lote/Caja)
                    </label>
                  </div>
                  <div class="form-check form-switch p-0 d-flex align-items-center bg-white border rounded px-3 py-2 shadow-sm" v-if="moduloActivo('fraccionable')">
                    <input class="form-check-input ms-0 me-2 mt-0" type="checkbox" v-model="nuevoProducto.esFraccionable" id="checkFraccionable">
                    <label class="form-check-label text-dark fw-medium" style="font-size:0.9rem;" for="checkFraccionable">
                      <i class="bi bi-droplet text-info me-1"></i>Venta Fraccionable (Peso/Medida)
                    </label>
                  </div>
                  <div class="form-check form-switch p-0 d-flex align-items-center bg-white border rounded px-3 py-2 shadow-sm" v-if="moduloActivo('perecederos')">
                    <input class="form-check-input ms-0 me-2 mt-0" type="checkbox" v-model="nuevoProducto.perecedero" id="checkPerecedero">
                    <label class="form-check-label text-dark fw-medium" style="font-size:0.9rem;" for="checkPerecedero">
                      <i class="bi bi-calendar-x text-warning me-1"></i>Producto Perecedero
                    </label>
                  </div>
                </div>
              </div>

              <div class="p-4">
                <div class="row g-4">
                  <!-- Columna: COMPRA -->
                  <div class="col-12 col-lg-6 border-end-lg">
                    <h6 class="fw-bold text-tenant mb-3"><i class="bi bi-cart-arrow-down me-2"></i>Costo de Compra</h6>
                    
                    <!-- Unitario -->
                    <div v-if="!compraMayorista" class="form-floating">
                      <input v-model.number="nuevoProducto.precioCompra" type="number" class="form-control" placeholder="Costo" min="0" />
                      <label>Costo por unidad ($)</label>
                      <small class="text-muted mt-1 d-block">Lo que pagás por cada unidad.</small>
                    </div>

                    <!-- Mayorista -->
                    <div v-else class="p-3 bg-light rounded border">
                      <div class="row g-3">
                        <div class="col-12">
                          <div class="form-floating">
                            <input v-model.number="costoTotalLote" type="number" class="form-control" placeholder="Costo total" min="0" step="0.01" />
                            <label>Costo total del lote/caja ($)</label>
                          </div>
                        </div>
                        <div class="col-12 col-sm-6">
                          <div class="form-floating">
                            <input v-model.number="cantidadLote" type="number" class="form-control" placeholder="Cantidad" min="1" />
                            <label>Unidades en el lote</label>
                          </div>
                        </div>
                        <div class="col-12 col-sm-6">
                          <div class="form-floating">
                            <input :value="costoUnitarioCalculado" type="text" class="form-control bg-white fw-bold text-primary" readonly />
                            <label>Costo unitario calculado ($)</label>
                          </div>
                        </div>
                        <!-- Venta por peso en lote -->
                        <div class="col-12 mt-3 pt-3 border-top">
                          <div class="form-check form-switch mb-2">
                            <input class="form-check-input" type="checkbox" id="switchPeso" v-model="ventaPorPeso" />
                            <label class="form-check-label fw-semibold small" for="switchPeso">Comprado por peso total (kg/g)</label>
                          </div>
                          <div v-if="ventaPorPeso" class="row g-2">
                            <div class="col-6">
                              <div class="form-floating">
                                <input v-model.number="pesoTotalLote" type="number" class="form-control form-control-sm" placeholder="Peso total" min="0" step="0.01" />
                                <label>Peso total lote (kg)</label>
                              </div>
                            </div>
                            <div class="col-6">
                              <div class="form-floating">
                                <input :value="costoPorKgCalculado" type="text" class="form-control form-control-sm bg-white" readonly />
                                <label>Costo x kg calculado ($)</label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Columna: VENTA y EXTRAS -->
                  <div class="col-12 col-lg-6">
                    <h6 class="fw-bold text-success mb-3"><i class="bi bi-tag me-2"></i>Precio de Venta</h6>
                    
                    <!-- Venta Unitaria Normal -->
                    <div v-if="!nuevoProducto.esFraccionable">
                      <div class="form-floating mb-2">
                        <input v-model.number="nuevoProducto.precio" type="number" class="form-control" placeholder="Precio" min="0" />
                        <label>Precio de venta al público ($)</label>
                      </div>
                      <div v-if="compraMayorista && costoUnitarioCalculado !== '—'" class="alert alert-success py-2 mb-0 mt-2 small">
                        <strong>Margen aprox:</strong> <span :class="margenMayorista >= 30 ? 'text-success' : 'text-danger'">{{ margenMayorista }}%</span>
                        (Costo: ${{ costoUnitarioCalculado }})
                      </div>
                    </div>

                    <!-- Venta Fraccionable -->
                    <div v-else class="p-3 bg-light rounded border border-info">
                      <div class="row g-3">
                        <div class="col-12">
                          <label class="form-label small fw-semibold">Unidad de medida de venta</label>
                          <select v-model="nuevoProducto.unidadMedida" class="form-select">
                            <option value="">— Seleccionar —</option>
                            <option value="Litro">Litro (L)</option>
                            <option value="Mililitro">Mililitro (ml)</option>
                            <option value="Kilogramo">Kilogramo (kg)</option>
                            <option value="Gramo">Gramo (g)</option>
                            <option value="Metro">Metro (m)</option>
                            <option value="Centímetro">Centímetro (cm)</option>
                            <option value="Unidad">Unidad (u)</option>
                          </select>
                        </div>
                        <div class="col-12">
                          <label class="form-label small fw-semibold">Precio de venta por {{ nuevoProducto.unidadMedida || 'unidad' }}</label>
                          <div class="input-group">
                            <span class="input-group-text bg-white fw-bold">$</span>
                            <input v-model.number="nuevoProducto.precioVentaUnitario" type="number" step="0.01" min="0" class="form-control form-control-lg" placeholder="0.00" />
                          </div>
                        </div>
                        <div class="col-12 mt-2 pt-2 border-top">
                          <label class="form-label small fw-semibold text-muted">Stock actual (en {{ nuevoProducto.unidadMedida || 'unidades' }})</label>
                          <input v-model.number="nuevoProducto.stockDecimal" type="number" step="0.01" min="0" class="form-control form-control-sm" placeholder="0.00" />
                        </div>
                      </div>
                    </div>

                    <!-- Vencimiento (Perecedero) -->
                    <div v-if="nuevoProducto.perecedero" class="mt-4 p-3 bg-warning bg-opacity-10 rounded border border-warning">
                      <h6 class="fw-bold text-warning mb-2"><i class="bi bi-calendar-event me-2"></i>Vencimiento</h6>
                      <div class="form-floating">
                        <input v-model="nuevoProducto.fechaVencimiento" type="date" class="form-control bg-white" />
                        <label>Fecha de vencimiento</label>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>


            <!-- Botones -->
            <div class="d-flex justify-content-end gap-3 mt-4">
              <button @click="cancelarAgregarProducto" class="btn btn-outline-danger btn-lg px-5" :disabled="creando">
                Cancelar
              </button>
              <button @click="agregarProducto" class="btn btn-primary btn-lg px-5" :disabled="creando">
                <template v-if="creando">
                  <span class="spinner-border spinner-border-sm me-2" role="status"></span>Creando...
                </template>
                <template v-else>
                  <i class="bi bi-check2-circle me-2"></i>Agregar
                </template>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel: Ajuste Global de Precios -->
    <div v-if="mostrarEditarPrecioGlobal" class="fixed-bottom bg-white border-top shadow-lg">
      <div class="container py-4">
        <div class="row justify-content-center">
          <div class="col-12 col-md-8 col-lg-6">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h3 class="mb-0 text-success fw-bold">
                <i class="bi bi-globe me-2"></i>Ajuste Global de Precios
              </h3>
              <button @click="cancelarEdicionPrecio" class="btn btn-link text-danger fs-4" title="Cerrar">
                <i class="bi bi-x-circle"></i>
              </button>
            </div>

            <div class="row g-3">
              <div class="col-12 col-md-6">
                <label class="form-label fw-semibold">Porcentaje de ajuste</label>
                <div class="input-group input-group-lg">
                  <span class="input-group-text"><i class="bi bi-percent"></i></span>
                  <input v-model.number="porcentajeCambio" type="number" class="form-control" placeholder="ej: 10 o -5" step="0.1" />
                </div>
                <small class="text-muted">
                  Valores positivos aumentan, negativos reducen los precios.
                </small>
              </div>

              <!-- Vista previa de precios -->
              <div class="col-12" v-if="porcentajeCambio !== 0 && productos.length > 0">
                <label class="form-label fw-semibold text-muted">Vista previa</label>
                <div class="border rounded" style="max-height: 160px; overflow-y: auto;">
                  <table class="table table-sm table-striped mb-0">
                    <thead class="table-dark sticky-top">
                      <tr>
                        <th>Producto</th>
                        <th class="text-end">Precio actual</th>
                        <th class="text-end">Precio nuevo</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="p in productos" :key="p._id">
                        <td>{{ p.nombre }}</td>
                        <td class="text-end text-muted">${{ p.precio }}</td>
                        <td class="text-end fw-semibold" :class="porcentajeCambio > 0 ? 'text-danger' : 'text-success'">
                          ${{ (p.precio * (1 + porcentajeCambio / 100)).toFixed(2) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="col-12 d-flex justify-content-end gap-3 mt-2">
                <button @click="cancelarEdicionPrecio" class="btn btn-outline-danger btn-lg px-5">
                  <i class="bi bi-x-circle me-2"></i>Cancelar
                </button>
                <button @click="aplicarCambioGlobal" class="btn btn-success btn-lg px-5">
                  <i class="bi bi-check2-all me-2"></i>Aplicar Cambio
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmacion de eliminacion -->
    <div v-if="mostrarConfirmacion" class="modal-overlay">
      <div class="modal-box">
        <p>
          Estas seguro de que deseas eliminar el producto
          <strong>{{ productoAEliminar ? productoAEliminar.nombre : 'Producto desconocido' }}</strong>?
        </p>
        <div class="d-flex justify-content-end gap-2 mt-3">
          <button @click="cancelarEliminacion" class="btn btn-secondary">Cancelar</button>
          <button @click="confirmarEliminacion" class="btn btn-danger">Si, eliminar</button>
        </div>
      </div>
    </div>

    <!-- Modal de variantes -->
    <div v-if="mostrarVariantes" class="modal-overlay">
      <div class="modal-box" style="max-width: 700px; width: 95%;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">
            <i class="bi bi-grid-3x3 me-2 text-info"></i>Variantes: {{ productoVariantes?.nombre }}
          </h5>
          <button @click="mostrarVariantes = false" class="btn-close"></button>
        </div>
        <VariantesManager :productoId="productoVariantes?._id" @updated="cargarProductos" />
      </div>
    </div>

    <!-- Modal de merma (registrar pérdida de producto perecedero) -->

    <!-- Modal de Lotes -->
    <div v-if="mostrarLotes" class="modal-overlay">
      <div class="modal-box" style="max-width: 650px;">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">
            <i class="bi bi-calendar-range me-2 text-warning"></i>Lotes: {{ productoLotes?.nombre }}
          </h5>
          <button @click="mostrarLotes = false" class="btn-close"></button>
        </div>
        <div v-if="cargandoLotes" class="text-center py-3"><Spinner /></div>
        <div v-else-if="lotes.length === 0" class="text-muted text-center py-3">Sin lotes registrados</div>
        <table v-else class="table table-sm table-striped">
          <thead><tr><th>Ingreso</th><th>Vencimiento</th><th>Cant.</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            <tr v-for="l in lotes" :key="l._id" :class="l.estadoVencimiento === 'vencido' ? 'table-danger' : l.estadoVencimiento === 'proximo' ? 'table-warning' : ''">
              <td><small>{{ formatFechaCorta(l.fechaIngreso) }}</small></td>
              <td><small>{{ formatFechaCorta(l.fechaVencimiento) }}</small></td>
              <td>{{ l.cantidad }}</td>
              <td>
                <span class="badge" :class="l.estadoVencimiento === 'vencido' ? 'bg-danger' : l.estadoVencimiento === 'proximo' ? 'bg-warning text-dark' : 'bg-success'">{{ l.estadoVencimiento }} ({{ l.diasRestantes }}d)</span>
              </td>
              <td>
                <button v-if="l.activo && l.estadoVencimiento === 'vencido'" @click="darDeBajaLote(l)" class="btn btn-sm btn-outline-danger" :disabled="dandoBajaLote">
                  <i class="bi bi-x-circle"></i> Baja
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="mostrarMerma" class="modal-overlay">
      <div class="modal-box">
        <h6 class="fw-bold mb-2">
          <i class="bi bi-trash3 me-2 text-warning"></i>Registrar merma
        </h6>
        <p class="text-muted small mb-2">
          Producto: <strong>{{ productoMerma?.nombre }}</strong> — Stock: {{ productoMerma?.stock }}
        </p>
        <div class="mb-2">
          <label class="form-label small fw-semibold">Cantidad a descontar</label>
          <input v-model.number="cantidadMerma" type="number" class="form-control" min="1" :max="productoMerma?.stock" />
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold">Motivo</label>
          <select v-model="motivoMerma" class="form-select form-select-sm">
            <option value="Producto vencido">Producto vencido</option>
            <option value="Producto dañado">Producto dañado</option>
            <option value="Pérdida/rotura">Pérdida/rotura</option>
            <option value="Otro">Otro</option>
          </select>
        </div>
        <div v-if="cantidadMerma > 0 && productoMerma?.precioCompra" class="alert alert-warning py-1 small mb-3">
          <i class="bi bi-exclamation-triangle me-1"></i>
          Pérdida estimada: <strong>${{ (cantidadMerma * (productoMerma?.precioCompra || productoMerma?.precio)).toFixed(2) }}</strong>
        </div>
        <div class="d-flex justify-content-end gap-2">
          <button @click="mostrarMerma = false" class="btn btn-secondary btn-sm">Cancelar</button>
          <button @click="confirmarMerma" class="btn btn-warning btn-sm" :disabled="registrandoMerma || cantidadMerma < 1 || cantidadMerma > productoMerma?.stock">
            <span v-if="registrandoMerma" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-check2 me-1"></i>Registrar merma
          </button>
        </div>
      </div>
    </div>


  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { obtenerProductosPorCategoria, crearProducto, actualizarProducto, eliminarProducto, buscarGlobal, registrarMerma } from '@/services/productoService';
import { crearVenta } from '@/services/ventaService';
import { obtenerLotesProducto, desactivarLote } from '@/services/loteService';
import { obtenerCategoriaPorId, obtenerCategorias } from '@/services/categoriaService';
import { registrarActividad } from '@/services/actividadService';
import { useAuth } from '@/composables/useAuth';
import Spinner from '@/components/appSpinner.vue';
import BarcodeScanner from '@/components/BarcodeScanner.vue';
import VariantesManager from '@/components/VariantesManager.vue';
import ImprimirEtiqueta from '@/components/ImprimirEtiqueta.vue';
import { useTenant } from '@/composables/useTenant';
import { useTenantConfig } from '@/composables/useTenantConfig';

export default {
  name: 'ProductosView',
  components: { Spinner, BarcodeScanner, VariantesManager, ImprimirEtiqueta },

  setup() {
    const route = useRoute();
    const auth = useAuth();
    const umbralStock = auth.umbralStock;
    const tenant = useTenant();
    const { moduloActivo } = useTenantConfig();

    // --- Estado reactivo ---
    const categoriaId = ref(route.params.categoriaId);
    const nombreCategoria = ref('');
    const productos = ref([]);
    const todasCategorias = ref([]);
    const porcentajeCambio = ref(0);
    const cargando = ref(false);
    const creando = ref(false);
    const eliminando = ref(null);
    const page = ref(1);
    const limit = ref(10);
    const total = ref(0);

    const mostrarAgregarProducto = ref(false);
    const mostrarEditarPrecioGlobal = ref(false);
    const mostrarConfirmacion = ref(false);
    const productoAEliminar = ref(null);

    // Estado de venta
    const mostrarVenta = ref(false);
    const productoVendiendo = ref(null);
    const cantidadVenta = ref(1);
    const precioVenta = ref(0);
    const tipoPago = ref('efectivo');
    const vendiendo = ref(false);

    const totalVenta = computed(() => {
      return ((cantidadVenta.value || 0) * (precioVenta.value || 0)).toFixed(2);
    });

    const nuevoProducto = ref({
      nombre: '',
      descripcion: '',
      precio: 0,
      precioCompra: null,
      stock: 0,
      codigoBarras: '',
      categoriaId: categoriaId.value,
      perecedero: false,
      fechaVencimiento: '',
      esFraccionable: false,
      unidadMedida: '',
      stockDecimal: null,
      precioVentaUnitario: null,
    });

    // ── Merma ──
    const mostrarMerma = ref(false);
    const productoMerma = ref(null);
    const cantidadMerma = ref(1);
    const motivoMerma = ref('Producto vencido');
    const registrandoMerma = ref(false);

    // ── Variantes ──
    const mostrarVariantes = ref(false);
    const productoVariantes = ref(null);

    // ── Lotes ──
    const mostrarLotes = ref(false);
    const productoLotes = ref(null);
    const lotes = ref([]);
    const cargandoLotes = ref(false);
    const dandoBajaLote = ref(false);

    const abrirLotes = async (producto) => {
      productoLotes.value = producto;
      mostrarLotes.value = true;
      cargandoLotes.value = true;
      try {
        const { data } = await obtenerLotesProducto(producto._id);
        lotes.value = data;
      } catch { lotes.value = []; }
      cargandoLotes.value = false;
    };

    const darDeBajaLote = async (lote) => {
      dandoBajaLote.value = true;
      try {
        await desactivarLote(lote._id);
        await abrirLotes(productoLotes.value);
        await cargarProductos();
      } catch (e) { console.error(e); }
      dandoBajaLote.value = false;
    };

    const abrirVariantes = (producto) => {
      productoVariantes.value = producto;
      mostrarVariantes.value = true;
    };

    // ── Mayorista / Peso ──
    const compraMayorista = ref(false);
    const costoTotalLote = ref(null);
    const cantidadLote = ref(null);
    const ventaPorPeso = ref(false);
    const pesoTotalLote = ref(null);

    const costoUnitarioCalculado = computed(() => {
      if (!costoTotalLote.value || !cantidadLote.value || cantidadLote.value <= 0) return '—';
      return (costoTotalLote.value / cantidadLote.value).toFixed(2);
    });

    const costoPorKgCalculado = computed(() => {
      if (!costoTotalLote.value || !pesoTotalLote.value || pesoTotalLote.value <= 0) return '—';
      return (costoTotalLote.value / pesoTotalLote.value).toFixed(2);
    });

    const margenMayorista = computed(() => {
      const costo = parseFloat(costoUnitarioCalculado.value);
      if (isNaN(costo) || costo <= 0 || !nuevoProducto.value.precio) return 0;
      return Math.round((nuevoProducto.value.precio - costo) / costo * 100);
    });

    // --- Carga de datos ---
    const cargarProductos = async () => {
      cargando.value = true;
      try {
        const { data } = await obtenerProductosPorCategoria(categoriaId.value, page.value, limit.value);
        productos.value = data.productos;
        total.value = data.total;
      } catch (e) {
        console.error('Error al cargar productos:', e);
      } finally {
        cargando.value = false;
      }
    };

    const cargarNombreCategoria = async () => {
      try {
        const response = await obtenerCategoriaPorId(categoriaId.value);
        nombreCategoria.value = response.data.nombre;
      } catch (error) {
        console.error('Error al obtener la categoria', error);
      }
    };

    // --- CRUD Producto ---
    const agregarProducto = async () => {
      if (!nuevoProducto.value.nombre.trim() || nuevoProducto.value.precio <= 0 || nuevoProducto.value.stock < 0) {
        console.error('Datos del producto no validos');
        return;
      }

      // Si es compra mayorista, calcular el precioCompra unitario
      if (compraMayorista.value) {
        const costoUnit = parseFloat(costoUnitarioCalculado.value);
        if (isNaN(costoUnit) || costoUnit <= 0) {
          alert('Ingresá el costo total y la cantidad del lote para calcular el costo unitario.');
          return;
        }
        nuevoProducto.value.precioCompra = costoUnit;
        // Si es por peso, usar peso total como stock
        if (ventaPorPeso.value && pesoTotalLote.value > 0) {
          nuevoProducto.value.stock = pesoTotalLote.value;
        } else if (!ventaPorPeso.value && cantidadLote.value > 0) {
          nuevoProducto.value.stock = cantidadLote.value;
        }
      }

      nuevoProducto.value.categoriaId = categoriaId.value;
      creando.value = true;
      try {
        const { data: productoCreado } = await crearProducto(nuevoProducto.value);
        productos.value.unshift({ ...productoCreado, editando: false, copiaOriginal: null });
        // Reset form
        nuevoProducto.value = { nombre: '', descripcion: '', precio: 0, precioCompra: null, stock: 0, codigoBarras: '', categoriaId: categoriaId.value, perecedero: false, fechaVencimiento: '', esFraccionable: false, unidadMedida: '', stockDecimal: null, precioVentaUnitario: null };
        compraMayorista.value = false;
        costoTotalLote.value = null;
        cantidadLote.value = null;
        ventaPorPeso.value = false;
        pesoTotalLote.value = null;
        // Cerrar panel
        mostrarAgregarProducto.value = false;

        registrarActividad({
          accion: 'producto_creado',
          detalle: `Se creó el producto "${productoCreado.nombre}" (Precio: $${productoCreado.precio}, Stock: ${productoCreado.stock})`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        alert('Producto creado exitosamente');
      } catch (error) {
        console.error('Error al agregar producto', error);
        alert('No se pudo crear el producto. Intenta de nuevo.');
      } finally {
        creando.value = false;
      }
    };

    const cancelarAgregarProducto = () => {
      mostrarAgregarProducto.value = false;
      nuevoProducto.value = { nombre: '', descripcion: '', precio: 0, precioCompra: null, stock: 0, codigoBarras: '', categoriaId: categoriaId.value, perecedero: false, fechaVencimiento: '', esFraccionable: false, unidadMedida: '', stockDecimal: null, precioVentaUnitario: null };
      compraMayorista.value = false;
      costoTotalLote.value = null;
      cantidadLote.value = null;
      ventaPorPeso.value = false;
      pesoTotalLote.value = null;
    };

    // --- Edicion individual (nombre, descripcion, precio — SIN stock) ---
    const editarProducto = (producto) => {
      producto.copiaOriginal = { ...producto };
      producto.editando = true;
    };

    const cancelarEdicion = (producto) => {
      Object.assign(producto, producto.copiaOriginal);
      producto.editando = false;
    };

    const guardarEdicion = async (producto) => {
      try {
        const datosActualizados = {
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          precio: producto.precio,
          precioCompra: producto.precioCompra,
          categoriaId: producto.categoriaId,
          codigoBarras: producto.codigoBarras || null,
        };
        const response = await actualizarProducto(producto._id, datosActualizados);
        Object.assign(producto, response.data);
        producto.editando = false;
        // Si cambió de categoría, quitar de la lista actual
        if (String(producto.categoriaId) !== String(categoriaId.value)) {
          productos.value = productos.value.filter(p => p._id !== producto._id);
        }

        registrarActividad({
          accion: 'producto_editado',
          detalle: `Se editó el producto "${datosActualizados.nombre}"`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

      } catch (error) {
        console.error('Error al actualizar el producto', error);
      }
    };

    // --- Venta (descontar stock) ---
    const abrirVenta = (producto) => {
      productoVendiendo.value = producto;
      cantidadVenta.value = 1;
      precioVenta.value = producto.precio;
      mostrarVenta.value = true;
    };

    const cancelarVenta = () => {
      mostrarVenta.value = false;
      productoVendiendo.value = null;
    };

    const confirmarVenta = async () => {
      if (!productoVendiendo.value || cantidadVenta.value < 1) return;
      if (cantidadVenta.value > productoVendiendo.value.stock) return;

      vendiendo.value = true;
      try {
        await crearVenta({
          items: [{ productoId: productoVendiendo.value._id, cantidad: cantidadVenta.value }],
          tipoPago: tipoPago.value,
        });
        mostrarVenta.value = false;
        productoVendiendo.value = null;
        await cargarProductos();
      } catch (error) {
        console.error('Error al registrar la venta:', error);
        alert('No se pudo registrar la venta.');
      } finally {
        vendiendo.value = false;
      }
    };

    // --- Eliminacion de producto ---
    const solicitarEliminacion = (producto) => {
      productoAEliminar.value = producto;
      mostrarConfirmacion.value = true;
    };

    const confirmarEliminacion = async () => {
      if (!productoAEliminar.value) return;
      try {
        await eliminarProducto(productoAEliminar.value._id);
        
        registrarActividad({
          accion: 'producto_eliminado',
          detalle: `Se eliminó el producto "${productoAEliminar.value.nombre}"`,
          usuario: auth.nombreUsuario.value,
          rol: auth.rol.value
        }).catch(e => console.error('[Actividad] Error:', e));

        productos.value = productos.value.filter(p => p._id !== productoAEliminar.value._id);
      } catch (error) {
        console.error('Error al eliminar el producto:', error);
      } finally {
        productoAEliminar.value = null;
        mostrarConfirmacion.value = false;
      }
    };

    const cancelarEliminacion = () => {
      productoAEliminar.value = null;
      mostrarConfirmacion.value = false;
    };



    // --- Asignar código de barras a producto existente ---
    const asignarCodigoBarras = async (producto, code) => {
      if (!code) return;
      try {
        await actualizarProducto(producto._id, { codigoBarras: code });
        producto.codigoBarras = code;
      } catch (err) {
        alert('No se pudo guardar el código de barras.');
      }
    };

    // --- Ajuste global de precios ---
    const aplicarCambioGlobal = async () => {
      const cambio = porcentajeCambio.value;
      if (cambio === 0) return;
      for (const producto of productos.value) {
        const nuevoPrecio = producto.precio * (1 + cambio / 100);
        producto.precio = Number(nuevoPrecio.toFixed(2));
        try {
          await actualizarProducto(producto._id, { precio: producto.precio });
        } catch (error) {
          console.error('Error al actualizar precio del producto', error);
        }
      }
    };

    const cancelarEdicionPrecio = () => {
      mostrarEditarPrecioGlobal.value = false;
      porcentajeCambio.value = 0;
    };

    // --- Toggles ---
    const toggleAgregarProducto = () => {
      mostrarAgregarProducto.value = !mostrarAgregarProducto.value;
    };

    // --- Barcode en registro ---
    const onBarcodeDetectedRegistro = (code) => {
      nuevoProducto.value.codigoBarras = code;
    };

    // --- Merma ---
    const abrirMerma = (producto) => {
      productoMerma.value = producto;
      cantidadMerma.value = 1;
      motivoMerma.value = 'Producto vencido';
      mostrarMerma.value = true;
    };

    const confirmarMerma = async () => {
      if (!productoMerma.value || cantidadMerma.value < 1) return;
      registrandoMerma.value = true;
      try {
        await registrarMerma(productoMerma.value._id, cantidadMerma.value, motivoMerma.value);
        productoMerma.value.stock -= cantidadMerma.value;
        mostrarMerma.value = false;
        alert(`Merma registrada: ${cantidadMerma.value} unidad(es) de ${productoMerma.value.nombre}`);
      } catch (err) {
        alert('Error al registrar merma: ' + (err.response?.data?.error || err.message));
      } finally {
        registrandoMerma.value = false;
      }
    };

    // ── Filtros variantes (ropa) ──
    const filtroTalle = ref('');
    const filtroColor = ref('');
    const filtroGenero = ref('');

    const tieneVariantes = computed(() => productos.value.some(p => p.variantes?.length > 0));

    const tallesDisponibles = computed(() => {
      const s = new Set();
      productos.value.forEach(p => p.variantes?.forEach(v => v.talle && s.add(v.talle)));
      return [...s].sort();
    });

    const coloresDisponibles = computed(() => {
      const s = new Set();
      productos.value.forEach(p => p.variantes?.forEach(v => v.color && s.add(v.color)));
      return [...s].sort();
    });

    const generosDisponibles = computed(() => {
      const s = new Set();
      productos.value.forEach(p => p.variantes?.forEach(v => v.genero && s.add(v.genero)));
      return [...s].filter(Boolean);
    });

    const productosFiltrados = computed(() => {
      if (!filtroTalle.value && !filtroColor.value && !filtroGenero.value) return productos.value;
      return productos.value.filter(p => {
        if (!p.variantes?.length) return false;
        return p.variantes.some(v =>
          (!filtroTalle.value || v.talle === filtroTalle.value) &&
          (!filtroColor.value || v.color === filtroColor.value) &&
          (!filtroGenero.value || v.genero === filtroGenero.value)
        );
      });
    });

    // --- Perecedero helpers ---
    const esVencido = (fecha) => {
      if (!fecha) return false;
      return new Date(fecha) < new Date();
    };

    const esPorVencer = (fecha) => {
      if (!fecha) return false;
      const diff = new Date(fecha) - new Date();
      return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000; // within 7 days
    };

    const formatFechaCorta = (fecha) => {
      if (!fecha) return '';
      return new Date(fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
    };

    // --- Barcode en tabla (buscar o crear) ---
    const productoDestacado = ref(null);

    const onBarcodeEnTabla = async (code) => {
      // 1. Buscar en los productos ya cargados en la tabla
      const encontrado = productos.value.find(p => p.codigoBarras === code);
      if (encontrado) {
        productoDestacado.value = { encontrado: true, id: encontrado._id, nombre: encontrado.nombre, stock: encontrado.stock, precio: encontrado.precio, codigo: code };
        // Scroll al producto encontrado
        setTimeout(() => {
          const el = document.querySelector('.table-success');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
        return;
      }
      // 2. Si no está en la tabla, buscar en el backend
      try {
        const { data } = await buscarGlobal(code);
        const prod = (data.productos || []).find(p => p.codigoBarras === code);
        if (prod) {
          // Existe en otro lugar: informar y abrir edición del form si está en esta categoría
          productoDestacado.value = { encontrado: true, id: prod._id, nombre: prod.nombre, stock: prod.stock, precio: prod.precio, codigo: code };
          return;
        }
      } catch (e) { /* continuar */ }
      // 3. No existe: pre-llenar el formulario de nuevo producto y abrirlo
      nuevoProducto.value = { nombre: '', descripcion: '', precio: 0, precioCompra: null, stock: 0, codigoBarras: code, categoriaId: categoriaId.value, perecedero: false, fechaVencimiento: '', esFraccionable: false, unidadMedida: '', stockDecimal: null, precioVentaUnitario: null };
      mostrarAgregarProducto.value = true;
      productoDestacado.value = { encontrado: false, codigo: code };
    };

    const toggleEditarPrecioGlobal = () => {
      mostrarEditarPrecioGlobal.value = !mostrarEditarPrecioGlobal.value;
    };

    // --- Lifecycle ---
    onMounted(() => {
      cargarProductos();
      cargarNombreCategoria();
      obtenerCategorias().then(({ data }) => { todasCategorias.value = data; }).catch(() => {});
    });

    watch(() => route.params.categoriaId, (nuevoId) => {
      categoriaId.value = nuevoId;
      nuevoProducto.value.categoriaId = nuevoId;
      cargarProductos();
      cargarNombreCategoria();
    });

    return {
      auth,
      umbralStock,
      nombreCategoria,
      productos,
      todasCategorias,
      nuevoProducto,
      porcentajeCambio,
      cargando,
      creando,
      categoriaId,
      eliminando,
      page,
      limit,
      total,
      mostrarAgregarProducto,
      mostrarEditarPrecioGlobal,
      mostrarConfirmacion,
      productoAEliminar,
      mostrarVenta,
      productoVendiendo,
      cantidadVenta,
      precioVenta,
      vendiendo,
      tipoPago,
      totalVenta,
      cargarProductos,
      agregarProducto,
      cancelarAgregarProducto,
      editarProducto,
      cancelarEdicion,
      guardarEdicion,
      abrirVenta,
      cancelarVenta,
      confirmarVenta,
      solicitarEliminacion,
      confirmarEliminacion,
      cancelarEliminacion,

      asignarCodigoBarras,
      aplicarCambioGlobal,
      cancelarEdicionPrecio,
      toggleAgregarProducto,
      toggleEditarPrecioGlobal,
      onBarcodeDetectedRegistro,
      productoDestacado,
      onBarcodeEnTabla,
      // Mayorista
      compraMayorista,
      costoTotalLote,
      cantidadLote,
      ventaPorPeso,
      pesoTotalLote,
      costoUnitarioCalculado,
      costoPorKgCalculado,
      margenMayorista,
      // Merma / Perecederos
      mostrarMerma,
      productoMerma,
      cantidadMerma,
      motivoMerma,
      registrandoMerma,
      abrirMerma,
      confirmarMerma,
      esVencido,
      esPorVencer,
      formatFechaCorta,
      // Variantes
      mostrarVariantes,
      productoVariantes,
      abrirVariantes,
      // Lotes
      mostrarLotes,
      productoLotes,
      lotes,
      cargandoLotes,
      dandoBajaLote,
      abrirLotes,
      darDeBajaLote,
      tenant,
      moduloActivo,
      // Filtros variantes
      filtroTalle,
      filtroColor,
      filtroGenero,
      tieneVariantes,
      tallesDisponibles,
      coloresDisponibles,
      generosDisponibles,
      productosFiltrados,
    };
  },
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
}

.modal-box {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

/* Form sections for product creation */
.form-section {
  border: 1px solid #e9ecef;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.form-section-title {
  background: #f8f9fa;
  padding: 10px 16px;
  font-weight: 600;
  font-size: 0.9rem;
  border-bottom: 1px solid #e9ecef;
  color: #495057;
}

/* Product card grid */
.product-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.product-card {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 10px;
  overflow: hidden;
  transition: box-shadow 0.15s, border-color 0.15s;
}
.product-card:hover {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);
  border-color: #ced4da;
}
.product-card-highlighted {
  border-color: var(--primary-color, #FF8F00) !important;
  box-shadow: 0 0 0 3px rgba(255, 143, 0, 0.15) !important;
  animation: highlightPulse 2s ease-out;
}
@keyframes highlightPulse {
  0% { box-shadow: 0 0 0 5px rgba(255, 143, 0, 0.4); }
  100% { box-shadow: 0 0 0 3px rgba(255, 143, 0, 0.15); }
}

.product-card-body {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 12px;
  gap: 8px;
}

.product-info {
  flex: 1;
  min-width: 0;
}
.product-name {
  font-weight: 700;
  font-size: 0.88rem;
  color: #212529;
}
.product-desc {
  font-size: 0.75rem;
  margin-bottom: 0;
}

.product-meta {
  flex-shrink: 0;
  text-align: right;
}
.product-price {
  font-size: 1rem;
  font-weight: 700;
  color: #212529;
}
.stock-badge {
  font-size: 0.7rem;
  padding: 3px 8px;
}

.product-card-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 12px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.product-card-edit {
  padding: 12px 16px;
}

@media (max-width: 576px) {
  .product-card-body {
    flex-direction: column;
    gap: 8px;
  }
  .product-meta {
    text-align: left;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .product-card-actions {
    flex-wrap: wrap;
    gap: 6px;
  }
}
</style>
