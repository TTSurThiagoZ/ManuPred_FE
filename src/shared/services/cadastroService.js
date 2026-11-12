// Service dos cadastros do sistema — /api/v1/admin (tipos de chamado, locais e setores).
// Usado no Novo Chamado (lista de tipos) e nas telas do admin: Tipos & locais, Setores e SLA.

import { api } from "../../utils/api";

export const cadastroService = {
  // ===== Tipos de chamado =====

  // GET /api/v1/admin/tipos
  listarTipos: async () => {
    const response = await api.get('/api/v1/admin/tipos');
    return response.data; // TipoChamado[]: { id, nome, icone, slaHoras, acaoAoEstourar }
  },

  // POST /api/v1/admin/tipos — body: { nome, icone, slaHoras, acaoAoEstourar }
  criarTipo: async (tipo) => {
    const response = await api.post('/api/v1/admin/tipos', tipo);
    return response.data;
  },

  // PUT /api/v1/admin/tipos/{id} — usado também para salvar o SLA
  atualizarTipo: async (id, tipo) => {
    const response = await api.put(`/api/v1/admin/tipos/${id}`, tipo);
    return response.data;
  },

  // DELETE /api/v1/admin/tipos/{id}
  removerTipo: async (id) => {
    await api.delete(`/api/v1/admin/tipos/${id}`);
  },

  // ===== Locais =====

  // GET /api/v1/admin/locais
  listarLocais: async () => {
    const response = await api.get('/api/v1/admin/locais');
    return response.data; // Local[]: { id, nome, setor }
  },

  // POST /api/v1/admin/locais — body: { nome, setorId }
  criarLocal: async (local) => {
    const response = await api.post('/api/v1/admin/locais', local);
    return response.data;
  },

  // DELETE /api/v1/admin/locais/{id}
  removerLocal: async (id) => {
    await api.delete(`/api/v1/admin/locais/${id}`);
  },

  // ===== Setores =====

  // GET /api/v1/admin/setores
  listarSetores: async () => {
    const response = await api.get('/api/v1/admin/setores');
    return response.data; // Setor[]: { id, nome, responsavel }
  },

  // POST /api/v1/admin/setores — body: { nome, responsavelId }
  criarSetor: async (setor) => {
    const response = await api.post('/api/v1/admin/setores', setor);
    return response.data;
  },

  // DELETE /api/v1/admin/setores/{id}
  removerSetor: async (id) => {
    await api.delete(`/api/v1/admin/setores/${id}`);
  },
};
