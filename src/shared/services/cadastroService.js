// Service dos cadastros do sistema — /api/v1/admin (tipos de chamado, locais e setores).
// Usado no Novo Chamado para listar os tipos e locais cadastrados.

import { api } from "../../utils/api";

export const cadastroService = {
  // GET /api/v1/admin/tipos
  listarTipos: async () => {
    const response = await api.get('/api/v1/admin/tipos');
    return response.data; // TipoChamado[]: { id, nome, icone, slaHoras, acaoAoEstourar }
  },

  // GET /api/v1/admin/locais
  listarLocais: async () => {
    const response = await api.get('/api/v1/admin/locais');
    return response.data; // Local[]: { id, nome, setor }
  },

  // GET /api/v1/admin/setores
  listarSetores: async () => {
    const response = await api.get('/api/v1/admin/setores');
    return response.data; // Setor[]: { id, nome, responsavel }
  },
};
