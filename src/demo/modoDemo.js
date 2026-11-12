// Modo demonstração — usado só para apresentar e tirar prints das telas sem depender do back-end.
// Liga abrindo o site com ?demo=1 no endereço e desliga com ?demo=0 (fica salvo no navegador).
// Ligado, ele responde às chamadas da API (utils/api.js) com dados de exemplo guardados no localStorage.
// Desligado (padrão), nada aqui é usado e o site fala só com a API real.

import { api } from "../utils/api";

const CHAVE_ATIVO = "kipperDemo";
const CHAVE_DADOS = "kipperDemoDados";

// ===== Liga / desliga pelo endereço =====
const parametro = new URLSearchParams(window.location.search).get("demo");
if (parametro === "1") localStorage.setItem(CHAVE_ATIVO, "1");
if (parametro === "0") {
  localStorage.removeItem(CHAVE_ATIVO);
  localStorage.removeItem(CHAVE_DADOS);
  localStorage.removeItem("token");
}

export const modoDemoAtivo = localStorage.getItem(CHAVE_ATIVO) === "1";

// E-mails para entrar com cada perfil (qualquer senha)
export const LOGINS_DEMO = {
  "admin@predial.demo": "u-admin",
  "supervisor@predial.demo": "u-supervisor",
  "tecnico@predial.demo": "u-tecnico",
  "usuario@predial.demo": "u-ana",
};

// ===== Dados de exemplo =====
const diasAtras = (dias, hora = 9) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  d.setHours(hora, 15, 0, 0);
  return d.toISOString();
};

function dadosIniciais() {
  const users = [
    { id: "u-admin", name: "Fernanda Costa", email: "admin@predial.demo", role: "ADMIN_ROLE", createdAt: diasAtras(120) },
    { id: "u-supervisor", name: "Renata Silva", email: "supervisor@predial.demo", role: "SUPERVISOR_ROLE", createdAt: diasAtras(110) },
    { id: "u-tecnico", name: "Carlos Lima", email: "tecnico@predial.demo", role: "FUNCIONARIO_ROLE", createdAt: diasAtras(100) },
    { id: "u-marcos", name: "Marcos Paiva", email: "marcos@predial.demo", role: "FUNCIONARIO_ROLE", createdAt: diasAtras(90) },
    { id: "u-ana", name: "Ana Souza", email: "usuario@predial.demo", role: "USER_ROLE", createdAt: diasAtras(60) },
    { id: "u-joao", name: "João Reis", email: "joao@predial.demo", role: "USER_ROLE", createdAt: diasAtras(45) },
  ];
  const setores = [
    { id: "s-a", nome: "Bloco A", responsavelId: "u-supervisor" },
    { id: "s-b", nome: "Bloco B", responsavelId: "u-tecnico" },
    { id: "s-ref", nome: "Refeitório / Inspetoria", responsavelId: "u-marcos" },
  ];
  const locais = [
    { id: "l-1", nome: "Sala 1", setorId: "s-a" },
    { id: "l-elev", nome: "Elevador", setorId: "s-a" },
    { id: "l-12", nome: "Sala 12", setorId: "s-b" },
    { id: "l-22", nome: "Sala 22", setorId: "s-b" },
    { id: "l-corr", nome: "Corredor B", setorId: "s-b" },
    { id: "l-ref", nome: "Refeitório", setorId: "s-ref" },
    { id: "l-insp", nome: "Inspetoria", setorId: "s-ref" },
  ];
  const tipos = [
    { id: "t-hid", nome: "Hidráulico", icone: "🔧", slaHoras: 24, acaoAoEstourar: "Notificar supervisor" },
    { id: "t-ele", nome: "Elétrico", icone: "⚡", slaHoras: 12, acaoAoEstourar: "Marcar como urgente" },
    { id: "t-ar", nome: "Ar-condicionado", icone: "❄️", slaHoras: 48, acaoAoEstourar: "Notificar supervisor" },
    { id: "t-mob", nome: "Mobiliário", icone: "🪑", slaHoras: 72, acaoAoEstourar: "Sem ação automática" },
    { id: "t-limp", nome: "Limpeza", icone: "🧹", slaHoras: 24, acaoAoEstourar: "Sem ação automática" },
  ];
  const c = (id, tipoId, local, descricao, status, prioridade, solicitante, tecnico, abertura, finalizacao, patrimonio) => ({
    id, tipoId, localizacaoProblema: local, descricao, status, prioridade,
    usuarioSolicitanteId: solicitante, tecnicoResponsavelId: tecnico,
    dataAbertura: diasAtras(abertura), dataFinalizacao: finalizacao != null ? diasAtras(finalizacao, 16) : null,
    numeroPatrimonio: patrimonio || null, anexos: [],
  });
  const chamados = [
    c("c7d1e2f3-0513", "t-ele", "Corredor B, perto da escada", "Lâmpada queimada no corredor do segundo andar.", "ABERTO", "BAIXA", "u-ana", null, 0),
    c("b2c3d4e5-0512", "t-hid", "Banheiro do térreo", "Vazamento no encanamento embaixo da pia.", "ABERTO", "ALTA", "u-joao", null, 1),
    c("a9b8c7d6-0509", "t-ar", "Sala 22", "Ar-condicionado liga mas não gela.", "EM_ANDAMENTO", "URGENTE", "u-ana", "u-tecnico", 2),
    c("d4e5f6a7-0498", "t-ele", "Elevador do Bloco A", "Elevador fazendo um ruído estranho ao subir.", "AGUARDANDO_ASSISTENCIA_EXTERNA", "MEDIA", "u-joao", "u-supervisor", 5),
    c("e5f6a7b8-0490", "t-mob", "Sala 8", "Troca da fechadura da porta.", "CONCLUIDO", "MEDIA", "u-ana", "u-tecnico", 6, 1),
    c("f6a7b8c9-0485", "t-limp", "Refeitório", "Limpeza do piso depois da reforma.", "FINALIZADA", "BAIXA", "u-joao", "u-marcos", 9, 4, "3310"),
    c("a7b8c9d0-0480", "t-hid", "Sala 5", "Solicitação duplicada.", "REJEITADA", "BAIXA", "u-ana", "u-tecnico", 10, 9),
    c("b8c9d0e1-0477", "t-ar", "Sala 12", "Filtro do ar-condicionado sujo.", "FINALIZADA", "MEDIA", "u-ana", "u-tecnico", 14, 12, "4821"),
  ];
  return { users, setores, locais, tipos, chamados, proximo: 1 };
}

function carregarDados() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_DADOS));
    if (salvo?.chamados) return salvo;
  } catch {
    // dados corrompidos: começa de novo
  }
  return dadosIniciais();
}

let db = carregarDados();
const salvar = () => {
  try {
    localStorage.setItem(CHAVE_DADOS, JSON.stringify(db));
  } catch {
    // localStorage cheio (fotos grandes): continua só na memória
  }
};

// ===== Montagem das respostas no formato da API =====
const usuario = (id) => db.users.find((u) => u.id === id);
const tipo = (id) => db.tipos.find((t) => t.id === id);
const setorDTO = (s) => s && { id: s.id, nome: s.nome, responsavel: usuario(s.responsavelId) || null };
const localDTO = (l) => ({ id: l.id, nome: l.nome, setor: setorDTO(db.setores.find((s) => s.id === l.setorId)) || null });

function chamadoDTO(ch) {
  const t = tipo(ch.tipoId);
  return {
    ...ch,
    tipoNome: t?.nome ?? null,
    tipoIcone: t?.icone ?? null,
    usuarioSolicitanteNome: usuario(ch.usuarioSolicitanteId)?.name ?? null,
    tecnicoResponsavelNome: usuario(ch.tecnicoResponsavelId)?.name ?? null,
  };
}

function usuarioLogado(config) {
  const auth = config.headers?.Authorization || config.headers?.get?.("Authorization") || "";
  const id = auth.replace("Bearer demo-", "");
  return usuario(id);
}

class ErroDemo extends Error {
  constructor(status, message) {
    super(message);
    this.response = { status, data: { message } };
  }
}

const lerArquivo = (arquivo) =>
  new Promise((resolve) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => resolve(null);
    leitor.readAsDataURL(arquivo);
  });

async function responder(config) {
  const metodo = (config.method || "get").toLowerCase();
  const url = (config.url || "").replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const params = config.params || {};
  const corpo = typeof config.data === "string" ? JSON.parse(config.data || "{}") : config.data;
  const eu = usuarioLogado(config);
  let m;

  // --- Autenticação ---
  if (url === "/api/v1/auth/login" && metodo === "post") {
    const id = LOGINS_DEMO[(corpo?.email || "").toLowerCase()] || db.users.find((u) => u.email === corpo?.email)?.id;
    if (!id) throw new ErroDemo(401, "E-mail ou senha inválidos.");
    return { token: `demo-${id}` };
  }
  if (!eu) throw new ErroDemo(401, "Sessão expirada.");

  // --- Usuários ---
  if (url === "/api/v1/users/me") return { id: eu.id, email: eu.email, nome: eu.name, role: eu.role };
  if (url === "/api/v1/users" && metodo === "get") return db.users;
  if ((m = url.match(/^\/api\/v1\/users\/([^/]+)$/)) && metodo === "delete") {
    db.users = db.users.filter((u) => u.id !== m[1]);
    return salvar();
  }

  // --- Tipos ---
  if (url === "/api/v1/admin/tipos" && metodo === "get") return db.tipos;
  if (url === "/api/v1/admin/tipos" && metodo === "post") {
    const novo = { id: `t-${Date.now()}`, ...corpo };
    db.tipos.push(novo);
    salvar();
    return novo;
  }
  if ((m = url.match(/^\/api\/v1\/admin\/tipos\/([^/]+)$/))) {
    if (metodo === "put") {
      db.tipos = db.tipos.map((t) => (t.id === m[1] ? { ...t, ...corpo } : t));
      salvar();
      return tipo(m[1]);
    }
    if (metodo === "delete") {
      db.tipos = db.tipos.filter((t) => t.id !== m[1]);
      return salvar();
    }
  }

  // --- Locais ---
  if (url === "/api/v1/admin/locais" && metodo === "get") return db.locais.map(localDTO);
  if (url === "/api/v1/admin/locais" && metodo === "post") {
    const novo = { id: `l-${Date.now()}`, nome: corpo.nome, setorId: corpo.setorId || null };
    db.locais.push(novo);
    salvar();
    return localDTO(novo);
  }
  if ((m = url.match(/^\/api\/v1\/admin\/locais\/([^/]+)$/)) && metodo === "delete") {
    db.locais = db.locais.filter((l) => l.id !== m[1]);
    return salvar();
  }

  // --- Setores ---
  if (url === "/api/v1/admin/setores" && metodo === "get") return db.setores.map(setorDTO);
  if (url === "/api/v1/admin/setores" && metodo === "post") {
    const novo = { id: `s-${Date.now()}`, nome: corpo.nome, responsavelId: corpo.responsavelId || null };
    db.setores.push(novo);
    salvar();
    return setorDTO(novo);
  }
  if ((m = url.match(/^\/api\/v1\/admin\/setores\/([^/]+)$/)) && metodo === "delete") {
    db.setores = db.setores.filter((s) => s.id !== m[1]);
    return salvar();
  }

  // --- Chamados ---
  if (url === "/api/v1/solicitacoes/search") {
    let lista = db.chamados;
    // Usuário comum só vê os próprios chamados
    if (eu.role === "USER_ROLE") lista = lista.filter((c) => c.usuarioSolicitanteId === eu.id);
    if (params.status) lista = lista.filter((c) => c.status === params.status);
    if (params.prioridade) lista = lista.filter((c) => c.prioridade === params.prioridade);
    if (params.dataAberturaInicio) lista = lista.filter((c) => c.dataAbertura >= new Date(params.dataAberturaInicio).toISOString());
    if (params.dataAberturaFim) lista = lista.filter((c) => c.dataAbertura <= new Date(params.dataAberturaFim).toISOString());
    lista = [...lista].sort((a, b) => b.dataAbertura.localeCompare(a.dataAbertura));
    const size = Number(params.size) || 20;
    const page = Number(params.page) || 0;
    return {
      content: lista.slice(page * size, page * size + size).map(chamadoDTO),
      totalElements: lista.length,
      totalPages: Math.max(1, Math.ceil(lista.length / size)),
      number: page,
      size,
    };
  }

  if (url === "/api/v1/solicitacoes/relatorios") {
    let lista = db.chamados;
    if (params.inicio) lista = lista.filter((c) => c.dataAbertura >= new Date(params.inicio).toISOString());
    if (params.fim) lista = lista.filter((c) => c.dataAbertura <= new Date(params.fim).toISOString());
    const resolvidos = lista.filter((c) => c.dataFinalizacao && c.status !== "REJEITADA");
    const tempoMedio = resolvidos.length
      ? resolvidos.reduce((soma, c) => soma + (new Date(c.dataFinalizacao) - new Date(c.dataAbertura)), 0) / resolvidos.length / 86400000
      : 0;
    const porTipo = {};
    lista.forEach((c) => { porTipo[c.tipoId] = (porTipo[c.tipoId] || 0) + 1; });
    const [tipoTop, qtdTop] = Object.entries(porTipo).sort((a, b) => b[1] - a[1])[0] || [null, 0];
    const rejeitados = lista.filter((c) => c.status === "REJEITADA").length;
    return {
      totalChamados: lista.length,
      tempoMedioResolucaoDias: tempoMedio,
      tipoMaisFrequente: tipoTop ? `${tipo(tipoTop)?.icone ?? ""} ${tipo(tipoTop)?.nome ?? ""}`.trim() : null,
      tipoMaisFrequenteQtd: qtdTop,
      rejeitados,
      percentualRejeitados: lista.length ? (rejeitados / lista.length) * 100 : 0,
    };
  }

  if (url === "/api/v1/solicitacoes" && metodo === "post") {
    const campos = corpo instanceof FormData ? corpo : new FormData();
    if (!tipo(campos.get("tipoId"))) throw new ErroDemo(400, "Escolha um tipo de chamado.");
    const anexos = (await Promise.all(campos.getAll("anexos").map(lerArquivo))).filter(Boolean);
    const numero = String(514 + db.proximo++).padStart(4, "0");
    const novo = {
      id: `n${Date.now().toString(16).slice(-7)}-${numero}`,
      tipoId: campos.get("tipoId"),
      localizacaoProblema: campos.get("localizacaoProblema"),
      descricao: campos.get("descricao"),
      numeroPatrimonio: campos.get("numeroPatrimonio") || null,
      status: "ABERTO",
      prioridade: null,
      usuarioSolicitanteId: eu.id,
      tecnicoResponsavelId: null,
      dataAbertura: new Date().toISOString(),
      dataFinalizacao: null,
      anexos,
    };
    db.chamados.push(novo);
    salvar();
    return chamadoDTO(novo);
  }

  if ((m = url.match(/^\/api\/v1\/solicitacoes\/([^/]+)(?:\/(status|prioridade|tecnico))?$/))) {
    const chamado = db.chamados.find((c) => c.id === m[1]);
    if (!chamado) throw new ErroDemo(404, "Chamado não encontrado.");
    if (m[2] === "status") {
      chamado.status = params.status;
      const encerrado = ["CONCLUIDO", "FINALIZADA", "REJEITADA", "CANCELADO"].includes(params.status);
      chamado.dataFinalizacao = encerrado ? chamado.dataFinalizacao || new Date().toISOString() : null;
    }
    if (m[2] === "prioridade") chamado.prioridade = params.prioridade;
    if (m[2] === "tecnico") chamado.tecnicoResponsavelId = params.tecnicoId;
    if (m[2]) salvar();
    return chamadoDTO(chamado);
  }

  throw new ErroDemo(404, `Rota não disponível no modo demonstração: ${metodo.toUpperCase()} ${url}`);
}

// Troca o "adaptador" do Axios: as chamadas não vão para a rede, são respondidas aqui
if (modoDemoAtivo) {
  api.defaults.adapter = async (config) => {
    await new Promise((r) => setTimeout(r, 200)); // pequeno atraso, como uma API de verdade
    const data = await responder(config);
    return { data: data ?? null, status: 200, statusText: "OK", headers: {}, config, request: {} };
  };
}
