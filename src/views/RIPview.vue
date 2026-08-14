<template>
  <div class="gif-container d-flex flex-column justify-content-center align-items-center">
    <div class="gif-wrapper">
      <img src="/river-plate-madrid.gif" alt="GIF especial" class="expanded-gif" />
    </div>
    <h2 class="text-center text-primary mt-3">+ QEPD 03/04/1905 - 09/12/18</h2>
    <router-link to="/" class="btn btn-primary mt-4">
      <i class="bi bi-arrow-left me-2"></i>Volver al inicio
    </router-link>
  </div>
</template>

<script>
export default {
  name: 'RIPview',
};
</script>

<style scoped>
.gif-container {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 2rem;
}

.gif-wrapper {
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  border-radius: 10px;
  overflow: hidden;
}

.expanded-gif {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.3s ease;
}

.expanded-gif:hover {
  transform: scale(1.02);
}
</style>
