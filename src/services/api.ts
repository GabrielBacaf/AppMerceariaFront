import axios from 'axios';
import router from '../router'; // Assuming router is exported from src/router/index.ts

// Dynamic API URL based on current hostname (to support subdomains like loja1.localhost)
const protocol = window.location.protocol;
const hostname = window.location.hostname;
const apiPort = '8000'; // Default Laravel port
// If env var is set, use it as fallback/default, otherwise build dynamically
const defaultApiUrl = import.meta.env.VITE_API_URL || `http://localhost:${apiPort}/api/v1`;
const baseURL = hostname.includes('localhost') 
  ? `${protocol}//${hostname}:${apiPort}/api/v1` 
  : defaultApiUrl;

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true, // Importante para o Sanctum enviar os cookies CSRF
});

// Interceptor de Requisição (adicionar token, se necessário, embora Sanctum use cookies por padrão na mesma origin)
api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Allow axios to set content-type for FormData automatically
    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }
    
    return config;
  },
  (error: any) => Promise.reject(error)
);

// Interceptor de Resposta para capturar erros globais (401, 419)
api.interceptors.response.use(
  (response) => response,
  (error: any) => {
    if (error.response) {
      const status = error.response.status;
      
      // 401 Unauthorized ou 419 Page Expired
      if (status === 401 || status === 419) {
        // Limpar dados locais
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        
        // Redirecionar para o login correto, exceto se já estiver numa tela de login
        const currentPath = router.currentRoute.value.path;
        if (currentPath !== '/login' && currentPath !== '/admin/login') {
          if (currentPath.startsWith('/admin')) {
            router.push('/admin/login');
          } else {
            router.push('/login');
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
