import api from './api';

// Listar todos los proveedores (con productos vinculados)
export const obtenerProveedores = () => api.get('/Proveedores');

// Detalle de un proveedor
export const obtenerProveedor = (id) => api.get(`/Proveedores/${id}`);

// Crear un proveedor
export const crearProveedor = (datos) => api.post('/Proveedores', datos);

// Actualizar un proveedor
export const actualizarProveedor = (id, datos) => api.put(`/Proveedores/${id}`, datos);

// Eliminar un proveedor
export const eliminarProveedor = (id) => api.delete(`/Proveedores/${id}`);

// Vincular un producto a un proveedor
export const vincularProducto = (proveedorId, datos) =>
  api.post(`/Proveedores/${proveedorId}/productos`, datos);

// Desvincular un producto de un proveedor
export const desvincularProducto = (proveedorId, productoId) =>
  api.delete(`/Proveedores/${proveedorId}/productos/${productoId}`);
