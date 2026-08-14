import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// Importa el CSS de Bootstrap
import BootstrapVue3 from 'bootstrap-vue-3'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-vue-3/dist/bootstrap-vue-3.css'
import './assets/custom.scss'
import './assets/tenant-theme.css'
import './registerServiceWorker'

createApp(App).use(router).use(BootstrapVue3).mount('#app')

//monta la app