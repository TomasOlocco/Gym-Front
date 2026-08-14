/**
 * Configuración de terminología y módulos para la versión GYM.
 *
 * Este archivo define los labels y qué features están activas
 * para el rubro gimnasio. Versión simplificada single-rubro.
 */
const rubroConfig = {
  gym: {
    labels: {
      producto: 'Artículo',
      productos: 'Artículos',
      cliente: 'Socio',
      clientes: 'Socios',
      pedido: 'Pedido',
      pedidos: 'Pedidos',
      ingreso: 'Cobro',
      ingresos: 'Cobros',
      categoria: 'Categoría',
      categorias: 'Categorías',
      proveedor: 'Proveedor',
      proveedores: 'Proveedores',
      stock: 'Stock',
      turno: 'Turno',
      turnos: 'Turnos',
      membresia: 'Membresía',
      membresias: 'Membresías',
    },
    modulos: {
      // Módulos ACTIVOS para gym
      turnos: true,
      clientes: true,
      caja: true,
      estadisticas: true,
      empleados: true,
      tareas: true,
      gastosFijos: true,
      alertas: true,
      exportar: true,
      mercadoPago: true,
      codigoBarras: true,
      // Módulos INACTIVOS para gym
      cheques: false,
      cuentaCorriente: false,
      facturas: false,
      pedidos: false,
      perecederos: false,
      fraccionable: false,
      listasPrecios: false,
      variantes: false,
      vehiculos: false,
    },
  },
};

module.exports = rubroConfig;
