// Service de autenticação — /api/v1/auth (login, cadastro) e login via Firebase.

import { api } from "../../utils/api";


export const authService = {
  // Endereço que inicia o login com Google no back-end (Spring OAuth2).
  // O back-end manda para o Google e, depois, volta para /oauth2/redirect?token=... no site.
  urlLoginGoogle: () => `${api.defaults.baseURL}/oauth2/authorization/google`,

  // POST /api/v1/auth/login
  login: async (credentials) => {
    // credentials: { email, password }
    const response = await api.post('/api/v1/auth/login', credentials);
    return response.data; // TokenResponseDTO: { token }
  },

  // POST /api/v1/auth/register
  register: async (userData) => {
    // userData: { nome, email, password, fcmToken }
    const response = await api.post('/api/v1/auth/register', userData);
    return response.data;
  },

  // POST /api/v1/users/auth/firebase
  loginWithFirebase: async (token) => {
    const response = await api.post('/api/v1/users/auth/firebase', { token });
    return response.data; // TokenResponseDTO: { token }
  },
};