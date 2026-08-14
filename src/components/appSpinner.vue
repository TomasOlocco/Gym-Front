<!-- Spinner.vue -->
<template>
    <div class="text-center mt-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
      <p class="mt-2"><slot> Cargando datos...</slot></p>
    </div>
  </template>
  
  <script>
  export default {
    name: "appSpinner"
  };
  </script>
  
  <style scoped>
  /* Puedes incluir estilos específicos para el spinner aquí si lo deseas */
  </style>
  