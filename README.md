# Gym Front

Aplicación web para el staff del gimnasio: recepción y control de ingresos, socios, cobros, clases, rutinas, equipamiento y reportes.

**Stack:** Vue 3 · Vite · Vue Router · Bootstrap 5 (sólo CSS) · Bootstrap Icons

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173 — /api se redirige al backend en http://localhost:3000
```

Si el backend corre en otro puerto: `API_PROXY_TARGET=http://localhost:4000 npm run dev`.

## Producción

```bash
VITE_API_URL=https://tu-backend.com npm run build
npm start          # sirve dist/ como SPA (puerto $PORT o 8080)
```

> `VITE_API_URL` reemplaza a la antigua `VUE_APP_API_URL`. Agregá la URL del front en `ALLOWED_ORIGINS` del backend.

## Pantallas

| Sección | Pantalla | Para qué |
|---|---|---|
| Operación | Inicio | KPIs del día, vencimientos con aviso por WhatsApp, vencidos recientes, clases de hoy, equipos a revisar, ingresos de los últimos 14 días |
| | Recepción | Check-in: DNI + Enter registra el ingreso; por nombre muestra el estado antes de confirmar. Renovar o cobrar saldo desde ahí |
| | Socios | Listado con filtros por estado y saldo; ficha con membresías, pagos, asistencias, rutina (imprimible) y salud |
| | Cobros | Caja por período y medio de pago, cobros de membresía y sueltos |
| | Clases y horarios | Agenda del día con reservas y cupos; grilla semanal editable |
| Entrenamiento | Rutinas / Ejercicios | Armado de rutinas por días y biblioteca de ejercicios vinculada a las máquinas |
| | Equipamiento | Inventario, estado, service preventivo y registro de mantenimientos |
| Administración | Planes, Gastos, Reportes, Staff, Configuración | Sólo admin (Planes también recepción) |

El menú se arma según el rol del usuario (`src/router/index.js`, campo `meta.roles`). El botón de arriba a la izquierda lo achica a una tira de íconos (queda recordado en ese navegador). En pantallas chicas las tablas muestran las columnas principales y los formularios se abren como panel desde abajo.

## Estructura

```
src/
  api.js                axios + manejo de sesión expirada
  stores/               sesión (auth) y configuración del gimnasio
  composables/useUi.js  toasts y confirmaciones
  components/           modales, buscador de socios, gráficos, badges
  views/                una vista por pantalla
  utils/format.js       formatos de moneda/fechas y catálogos
  styles/main.scss      tema (Bootstrap + estilos propios)
```
