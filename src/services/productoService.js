import api from './api';

export const obtenerTodosLosProductos = () => {
  return api.get('/Productos');
};

 export const obtenerProductosPorCategoria = (categoriaId, page = 1, limit = 10) =>
  api.get('/Productos', {
    params: { categoriaId, page, limit }
  });

export const crearProducto = (producto) => {
  return api.post('/Productos', producto);
};

export const actualizarProducto = (id, producto) => {
  return api.put(`/Productos/${id}`, producto);
};

export const eliminarProducto = (id) => {
  return api.delete(`/Productos/${id}`);
};

export const buscarProductos = (q) => {
  return api.get('/Productos', { params: { q } })
}

export const buscarGlobal = (q) => {
  return api.get('/Busqueda', { params: { q } });
};

export const buscarPorPatente = (q) => {
  return api.get('/Busqueda/patente', { params: { q } });
};

export const obtenerProductosBajoStock = (page = 1, limit = 10, extraParams = {}) => {
  return api.get('/Productos/bajo-stock', {
    params: { page, limit, ...extraParams }
  });
};

export const reponerStock = (datos) => {
  return api.post('/Reposicion', datos);
};

export const reponerStockLote = (items) => {
  return api.post('/Reposicion/lote', { items });
};

export const registrarMerma = (productoId, cantidad, motivo) => {
  return api.post(`/Productos/${productoId}/merma`, { cantidad, motivo });
};

export const eliminarCategoria = (id) => {
  return api.delete(`/Categorias/${id}`);
};
