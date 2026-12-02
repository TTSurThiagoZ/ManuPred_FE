// Relatórios — rota: /relatorios (ADMIN_ROLE)
// Indicadores dos chamados num período (vindos de /solicitacoes/relatorios) e exportação em CSV.

import { useCallback, useEffect, useState } from "react";

import Layout from "../../shared/components/Layout";
import AbasAdmin from "../../shared/components/AbasAdmin";
import { solicitacaoService } from "../../shared/services/solicitacaoService";
import { getStatusMeta, getPrioridadeMeta, formatarData, codigoCurto, tipoChamado, localChamado, nomeTecnico } from "../../utils/chamados";

const fieldClass =
  "w-full py-3 px-4 bg-[#FAF7F2] border border-[#241F1A]/10 rounded-2xl font-body text-sm text-[#241F1A] outline-none transition focus:border-[#F39400] focus:ring-4 focus:ring-[#F39400]/10 [color-scheme:light]";
const labelClass = "font-body text-sm text-[#241F1A]/80 mb-1.5 block";
const cardClass = "bg-white rounded-2xl border border-[#241F1A]/10 p-6";

// A API espera data e hora (LocalDateTime): início e fim do dia escolhido
const inicioDoDia = (data) => (data ? `${data}T00:00:00` : undefined);
const fimDoDia = (data) => (data ? `${data}T23:59:59` : undefined);

const numero = (valor, casas = 0) =>
  Number(valor ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

// Aspas em volta de cada campo, para vírgulas e quebras de linha não quebrarem o CSV
const celula = (valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`;

export default function RelatoriosPage() {
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [relatorio, setRelatorio] = useState(null); // RelatorioDTO
  const [erro, setErro] = useState("");
  const [exportando, setExportando] = useState(false);

  const gerar = useCallback(async (periodo) => {
    setErro("");
    try {
      setRelatorio(await solicitacaoService.relatorio({ inicio: inicioDoDia(periodo.de), fim: fimDoDia(periodo.ate) }));
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      setErro(error.response?.data?.message || error.message || "Erro desconhecido");
    }
  }, []);

  // Ao abrir a tela, mostra o relatório de todo o período
  useEffect(() => {
    gerar({ de: "", ate: "" });
  }, [gerar]);

  const handleGerar = (e) => {
    e.preventDefault();
    gerar({ de, ate });
  };

  // Busca os chamados do período e baixa um arquivo .csv (abre no Excel)
  const exportarCsv = async () => {
    setErro("");
    setExportando(true);
    try {
      const data = await solicitacaoService.search({
        page: 0,
        size: 1000,
        sort: "dataAbertura,desc",
        dataAberturaInicio: inicioDoDia(de),
        dataAberturaFim: fimDoDia(ate),
      });
      const cabecalho = ["Código", "Tipo", "Local", "Descrição", "Status", "Prioridade", "Solicitante", "Técnico", "Abertura", "Finalização"];
      const linhas = (data.content || []).map((c) => [
        codigoCurto(c.id),
        tipoChamado(c),
        localChamado(c),
        c.descricao,
        getStatusMeta(c.status).label,
        getPrioridadeMeta(c.prioridade)?.label ?? "",
        c.usuarioSolicitanteNome,
        nomeTecnico(c) ?? "",
        formatarData(c.dataAbertura),
        c.dataFinalizacao ? formatarData(c.dataFinalizacao) : "",
      ]);
      // ";" é o separador que o Excel em português usa; o ﻿ faz o Excel ler os acentos certo
      const csv = "﻿" + [cabecalho, ...linhas].map((l) => l.map(celula).join(";")).join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      link.download = `relatorio-chamados${de ? `-${de}` : ""}${ate ? `-a-${ate}` : ""}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error("Erro ao exportar CSV:", error);
      setErro(error.response?.data?.message || error.message || "Não foi possível exportar.");
    } finally {
      setExportando(false);
    }
  };

  const total = relatorio?.totalChamados ?? 0;
  const percentualTipo = total ? Math.round(((relatorio?.tipoMaisFrequenteQtd ?? 0) / total) * 100) : 0;

  return (
    <Layout>
      <div className="flex flex-col w-full px-8 md:px-16 py-12 gap-8 max-w-6xl mx-auto">
        <div>
          <h1 className="font-serif text-4xl text-[#241F1A] mb-2">Relatórios</h1>
          <p className="font-body text-sm text-[#241F1A]/50">Indicadores dos chamados no período escolhido.</p>
        </div>

        <AbasAdmin />

        <form onSubmit={handleGerar} className={cardClass}>
          <p className="font-body text-xs font-semibold text-[#C96A00] uppercase tracking-wider mb-4 pb-2 border-b border-[#241F1A]/10">
            Filtrar relatório
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div>
              <label htmlFor="de" className={labelClass}>Período — de</label>
              <input id="de" type="date" className={fieldClass} value={de} onChange={(e) => setDe(e.target.value)} />
            </div>
            <div>
              <label htmlFor="ate" className={labelClass}>Período — até</label>
              <input id="ate" type="date" className={fieldClass} value={ate} onChange={(e) => setAte(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="font-body text-sm font-semibold bg-[#F39400] text-[#241F1A] rounded-2xl px-6 py-3 hover:bg-[#F39400]/90 transition-colors cursor-pointer"
            >
              Gerar relatório
            </button>
            <button
              type="button"
              onClick={exportarCsv}
              disabled={exportando}
              className="font-body text-sm font-semibold text-[#241F1A]/80 bg-[#241F1A]/5 border border-[#241F1A]/10 rounded-2xl px-5 py-3 hover:bg-[#241F1A]/10 transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              {exportando ? "Exportando..." : "Exportar CSV"}
            </button>
          </div>
        </form>

        {erro && (
          <div className="p-4 bg-red-500/10 border border-red-400/20 text-red-600 rounded-2xl text-sm font-body">
            {erro}
          </div>
        )}

        {relatorio && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className={cardClass}>
              <p className="font-body text-sm text-[#241F1A]/50 mb-2">Total no período</p>
              <p className="font-serif text-4xl text-[#241F1A]">{numero(total)}</p>
              <p className="font-body text-xs text-[#241F1A]/40 mt-1">chamados abertos</p>
            </div>
            <div className={cardClass}>
              <p className="font-body text-sm text-[#241F1A]/50 mb-2">Tempo médio de resolução</p>
              <p className="font-serif text-4xl text-emerald-700">
                {numero(relatorio.tempoMedioResolucaoDias, 1)} <span className="text-xl">dias</span>
              </p>
              <p className="font-body text-xs text-[#241F1A]/40 mt-1">da abertura à finalização</p>
            </div>
            <div className={cardClass}>
              <p className="font-body text-sm text-[#241F1A]/50 mb-2">Tipo mais frequente</p>
              <p className="font-serif text-2xl text-[#C96A00] leading-tight">{relatorio.tipoMaisFrequente || "—"}</p>
              <p className="font-body text-xs text-[#241F1A]/40 mt-1">
                {numero(relatorio.tipoMaisFrequenteQtd)} chamados ({percentualTipo}%)
              </p>
            </div>
            <div className={cardClass}>
              <p className="font-body text-sm text-[#241F1A]/50 mb-2">Chamados rejeitados</p>
              <p className="font-serif text-4xl text-red-600">{numero(relatorio.rejeitados)}</p>
              <p className="font-body text-xs text-[#241F1A]/40 mt-1">{numero(relatorio.percentualRejeitados, 0)}% do total</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
