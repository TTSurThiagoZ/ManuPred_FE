// Store do usuário logado (Zustand) — usada por todas as telas.
// fetchMe carrega o /me, login salva o token e logout limpa a sessão.

import { create } from 'zustand'
import { api } from '../utils/api'
import { authService } from '../shared/services/authService'

export const useUserStore = create((set, get) => ({
  user: null,
  loading: false,
  error: null,

  // Define token e dados de uma vez (ideal no login)
  setAuth: (token, user) => {
    if (token) localStorage.setItem('token', token)
    set({ token, user })
  },

  // Login com e-mail e senha: salva o token e carrega o /me (devolve o usuário)
  login: async (credentials) => {
    const { token } = await authService.login(credentials)
    localStorage.setItem('token', token)
    return get().fetchMe()
  },

  // Carrega o usuário logado; devolve o usuário ou lança o erro (quem chama decide o que fazer)
  fetchMe: async () => {
    set({ loading: true, error: null })
    try {
      const response = await api.get('/api/v1/users/me')
      set({ user: response.data, loading: false })
      return response.data
    } catch (err) {
      set({
        error: err.response?.data?.message || err.message || 'Erro desconhecido',
        loading: false
      })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, error: null })
  },
}))
