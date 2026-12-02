import { createApp } from 'vue';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/main.scss';
import App from './App.vue';
import router from './router';
import { cargarConfig } from './stores/gym';

cargarConfig();
createApp(App).use(router).mount('#app');
