// Instância Axios usada por todos os services (baseURL + token Bearer do localStorage).

import axios from 'axios';

export const api = axios.create({
  // Endereço do back-end vem do .env (VITE_API_BASE_URL); se não estiver lá, usa o servidor antigo
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://10.5.36.6:8080',
});

// Interceptor de Requisição: Injeta o Token JWT imediatamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      // Compatibilidade com Axios v1+ e versões anteriores
      if (config.headers.set) {
        config.headers.set('Authorization', `Bearer ${token}`);
      } else {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Resposta: Trata expiração de sessão (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    // O back devolve o motivo em { "erro": "..." }; copia para "message",
    // que é o campo que as telas mostram (senão aparece só "Request failed with status code 400")
    const data = error.response?.data;
    if (data && typeof data === 'object' && data.erro && !data.message) {
      data.message = data.erro;
    }
    return Promise.reject(error);
  }
);