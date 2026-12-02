// Perfis de acesso (roles vindas do /api/v1/users/me): nome, tela inicial e menu lateral de cada um.
// Usado pelo Layout (menu), pela RotaProtegida e pelas telas de login/splash.
// Roles da API: USER_ROLE, FUNCIONARIO_ROLE (técnico), SUPERVISOR_ROLE e ADMIN_ROLE.

export const USUARIO = "USER_ROLE";
export const TECNICO = "FUNCIONARIO_ROLE";
export const SUPERVISOR = "SUPERVISOR_ROLE";
export const ADMIN = "ADMIN_ROLE";

// Quem atende chamados (vê o painel Kanban e os finalizados)
export const EQUIPE_TECNICA = [TECNICO, SUPERVISOR];

const menuTecnico = [
  { icon: "view_kanban", label: "Painel de Chamados", path: "/painel" },
  { icon: "task_alt", label: "Finalizados", path: "/finalizados" },
];

export const PERFIS = {
  [USUARIO]: {
    label: "Usuário",
    telaInicial: "/chamados",
    menu: [
      { icon: "dashboard", label: "Meus Chamados", path: "/chamados" },
      { icon: "add_box", label: "Novo Chamado", path: "/chamados/novo" },
    ],
  },
  [TECNICO]: {
    label: "Técnico",
    telaInicial: "/painel",
    menu: menuTecnico,
  },
  [SUPERVISOR]: {
    label: "Supervisor",
    telaInicial: "/painel",
    menu: menuTecnico,
  },
  [ADMIN]: {
    label: "Administrador",
    telaInicial: "/todoschamados",
    menu: [
      { icon: "admin_panel_settings", label: "Todos os Chamados", path: "/todoschamados" },
      { icon: "group", label: "Usuários", path: "/usuarios" },
      { icon: "add_box", label: "Novo Chamado", path: "/chamados/novo" },
    ],
  },
};

// Se a role vier vazia ou desconhecida, trata como usuário comum
export function getPerfil(role) {
  return PERFIS[role] ?? PERFIS[USUARIO];
}

export const isEquipeTecnica = (role) => EQUIPE_TECNICA.includes(role);
