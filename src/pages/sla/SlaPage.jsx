// SLA / prazos por tipo de chamado — rota: /sla (ADMIN_ROLE)
// Define o prazo de resolução (em horas) de cada tipo e o que acontece quando o prazo estoura.

import { useCallback, useEffect, useState } from "react";

import Layout from "../../shared/components/Layout";
import AbasAdmin from "../../shared/components/AbasAdmin";
import { cadastroService } from "../../shared/services/cadastroService";

// Opções de ação ao estourar o prazo (texto salvo em acaoAoEstourar)
const ACOES = ["Notificar supervisor", "Marcar como urgente", "Sem ação automática"];

const fieldClass =
  "py-2 px-3 bg-[#FAF7F2] border border-[#241F1A]/10 rounded-xl font-body text-sm text-[#241F1A] outline-none transition focus:border-[#F39400] focus:ring-4 focus:ring-[#F39400]/10 [&>option]:bg-white";
const thClass = "font-body text-xs font-semibold text-[#241F1A]/50 uppercase tracking-wide px-5 py-3";

export default function SlaPage() {
  const [tipos, setTipos] = useState([]);
  // Valores que o admin está editando, por id do tipo: { slaHoras, acaoAoEstourar }
  const [edicao, setEdicao] = useState({});
  const [erro, setErro] = useState("");
  const [salvoId, setSalvoId] = useState(null);
  const [salvandoId, setSalvandoId] = useState(null);
  const [carregado, setCarregado] = useState(false);

  const carregar = useCallback(async () => {
    setErro("");
    try {
      const lista = (await cadastroService.listarTipos()) || [];
      setTipos(lista);
      setEdicao(
        Object.fromEntries(
          lista.map((t) => [t.id, { slaHoras: t.slaHoras ?? "", acaoAoEstourar: t.acaoAoEstourar || ACOES[2] }])
        )
      );
    } catch (error) {
      console.error("Erro ao carregar SLA:", error);
      setErro(error.response?.data?.message || error.message || "Erro desconhecido");
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const campo = (id, chave) => (e) =>
    setEdicao((atual) => ({ ...atual, [id]: { ...atual[id], [chave]: e.target.value } }));

  // PUT /admin/tipos/{id} com o tipo inteiro + o prazo novo
  const salvar = async (tipo) => {
    const valores = edicao[tipo.id];
    setErro("");
    setSalvandoId(tipo.id);
    try {
      await cadastroService.atualizarTipo(tipo.id, {
        nome: tipo.nome,
        icone: tipo.icone,
        slaHoras: valores.slaHoras === "" ? null : Number(valores.slaHoras),
        acaoAoEstourar: valores.acaoAoEstourar,
      });
      setSalvoId(tipo.id);
      setTimeout(() => setSalvoId((atual) => (atual === tipo.id ? null : atual)), 2000);
    } catch (error) {
      console.error("Erro ao salvar SLA:", error);
      setErro(error.response?.data?.message || error.message || "Não foi possível salvar o prazo.");
    } finally {
      setSalvandoId(null);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col w-full px-8 md:px-16 py-12 gap-8 max-w-6xl mx-auto">
        <div>
          <h1 className="font-serif text-4xl text-[#241F1A] mb-2">SLA / prazos por tipo de chamado</h1>
          <p className="font-body text-sm text-[#241F1A]/50">Quanto tempo cada tipo de chamado pode levar para ser resolvido.</p>
        </div>

        <AbasAdmin />

        <div className="bg-[#F39400]/10 border border-[#F39400]/20 rounded-2xl px-5 py-3.5 flex items-start gap-3">
          <span className="material-symbols-outlined text-[#C96A00] text-[18px] mt-0.5">info</span>
          <p className="font-body text-sm text-[#241F1A]/80">
            Quando o prazo estoura, o chamado pode ser sinalizado — por exemplo, virar urgente automaticamente.
          </p>
        </div>

        {erro && (
          <div className="p-4 bg-red-500/10 border border-red-400/20 text-red-600 rounded-2xl text-sm font-body">
            {erro}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#241F1A]/10 overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead>
              <tr className="border-b border-[#241F1A]/10 bg-[#241F1A]/[0.03]">
                <th className={thClass}>Tipo de chamado</th>
                <th className={thClass}>Prazo (SLA)</th>
                <th className={thClass}>Ação ao estourar</th>
                <th className={thClass}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {tipos.map((t) => {
                const valores = edicao[t.id] || {};
                return (
                  <tr key={t.id} className="border-b border-[#241F1A]/5 last:border-0">
                    <td className="px-5 py-4 font-body text-sm text-[#241F1A]">
                      <span className="mr-2">{t.icone || "🏷️"}</span>
                      {t.nome}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          className={`${fieldClass} w-24`}
                          placeholder="—"
                          value={valores.slaHoras}
                          onChange={campo(t.id, "slaHoras")}
                        />
                        <span className="font-body text-sm text-[#241F1A]/50">horas</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <select className={`${fieldClass} w-56`} value={valores.acaoAoEstourar} onChange={campo(t.id, "acaoAoEstourar")}>
                        {ACOES.map((a) => <option key={a}>{a}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => salvar(t)}
                        disabled={salvandoId === t.id}
                        className="font-body text-xs font-semibold bg-[#F39400] text-[#241F1A] rounded-full px-4 py-1.5 hover:bg-[#F39400]/90 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {salvandoId === t.id ? "Salvando..." : salvoId === t.id ? "Salvo ✓" : "Salvar"}
                      </button>
                    </td>
                  </tr>
                );
              })}

              {carregado && tipos.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center font-body text-sm text-[#241F1A]/50">
                    Nenhum tipo cadastrado. Cadastre na aba Tipos & locais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
