import { createApp } from 'vue';
import '@/css/app.css';
import { setupAuth } from '@/app/auth/setup-auth';
import App from './App.vue';
import router from './router';

const app = createApp(App);

setupAuth(router);

app.use(router);

app.mount('#app');
