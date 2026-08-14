import api from './api';

/**
 * Obtiene la configuración del tenant (colores, nombre, features, etc.)
 * Se llama una sola vez al iniciar la app
 */
export const obtenerConfig = () => api.get('/Config');
