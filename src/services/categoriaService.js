import api from './api';

export const obtenerCategorias = () => {
  return api.get('/Categorias');
};

// Función existente para obtener todas las categorías, etc.
export const obtenerCategoriaPorId = (id) => {
  return api.get(`/Categorias/${id}`);
};

export const crearCategoria = (categoria) => {
  // Espera un objeto { nombre: "..." }
  return api.post('/Categorias', categoria);
};

export const eliminarCategoria = (id) => {
  return api.delete(`/Categorias/${id}`);
};

export const editarCategoria = (id, data) => {
  return api.patch(`/Categorias/${id}`, data);
};

// Puedes agregar métodos para actualizar, etc.