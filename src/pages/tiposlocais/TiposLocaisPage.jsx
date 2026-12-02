// Tipos de chamado e locais — rota: /tiposlocais (ADMIN_ROLE)
// Cadastra e remove os tipos de chamado (usados no Novo Chamado) e os locais do prédio.

import { useCallback, useEffect, useState } from "react";

import Layout from "../../shared/components/Layout";
import AbasAdmin from "../../shared/components/AbasAdmin";
import { cadastroService } from "../../shared/services/cadastroService";

const fieldClass =
  "flex-1 min-w-0 py-2.5 px-4 bg-[#FAF7F2] border border-[#241F1A]/10 rounded-2xl font-body text-sm text-[#241F1A] placeholder:text-[#241F1A]/30 outline-none transition focus:border-[#F39400] focus:ring-4 focus:ring-[#F39400]/10 [&>option]:bg-white";
const btnAdicionar =
  "font-body text-sm font-semibold bg-[#F39400] text-[#241F1A] rounded-2xl px-5 py-2.5 hover:bg-[#F39400]/90 transition-colors disabled:opacity-50 cursor-pointer shrink-0";
const btnRemover =
  "ml-auto font-body text-xs font-semibold text-red-600 border border-red-400/25 rounded-full px-3 py-1.5 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-30";
const itemClass = "flex items-center gap-3 px-4 py-3 border-b border-[#241F1A]/5 last:border-0";

export default function TiposLocaisPage() {
  const [tipos, setTipos] = useState([]);
  const [locais, setLocais] = useState([]);
  const [setores, setSetores] = useState([]);
  const [erro, setErro] = useState("");

  const [novoTipo, setNovoTipo] = useState("");
  const [novoIcone, setNovoIcone] = useState("");
  const [novoLocal, setNovoLocal] = useState("");
  const [setorDoLocal, setSetorDoLocal] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setErro("");
    try {
      const [listaTipos, listaLocais, listaSetores] = await Promise.all([
        cadastroService.listarTipos(),
        cadastroService.listarLocais(),
        cadastroService.listarSetores(),
      ]);
      setTipos(listaTipos || []);
      setLocais(listaLocais || []);
      setSetores(listaSetores || []);
    } catch (error) {
      console.error("Erro ao carregar tipos e locais:", error);
      setErro(error.response?.data?.message || error.message || "Erro desconhecido");
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Executa uma ação na API e recarrega as listas
  async function executar(acao) {
    setErro("");
    setSalvando(true);
    try {
      await acao();
      await carregar();
      return true;
    } catch (error) {
      console.error("Erro ao salvar:", error);
      setErro(error.response?.data?.message || error.message || "Não foi possível salvar.");
      return false;
    } finally {
      setSalvando(false);
    }
  }

  const adicionarTipo = async (e) => {
    e.preventDefault();
    // SLA começa sem prazo; o admin define na aba SLA
    const ok = await executar(() =>
      cadastroService.criarTipo({ nome: novoTipo.trim(), icone: novoIcone.trim() || null, slaHoras: null, acaoAoEstourar: null })
    );
    if (ok) {
      setNovoTipo("");
      setNovoIcone("");
    }
  };

  const adicionarLocal = async (e) => {
    e.preventDefault();
    const ok = await executar(() => cadastroService.criarLocal({ nome: novoLocal.trim(), setorId: setorDoLocal || null }));
    if (ok) {
      setNovoLocal("");
      setSetorDoLocal("");
    }
  };

  const removerTipo = (tipo) => {
    if (!window.confirm(`Remover o tipo "${tipo.nome}"?`)) return;
    executar(() => cadastroService.removerTipo(tipo.id));
  };

  const removerLocal = (local) => {
    if (!window.confirm(`Remover o local "${local.nome}"?`)) return;
    executar(() => cadastroService.removerLocal(local.id));
  };

  return (
    <Layout>
      <div className="flex flex-col w-full px-8 md:px-16 py-12 gap-8 max-w-6xl mx-auto">
        <div>
          <h1 className="font-serif text-4xl text-[#241F1A] mb-2">Tipos de chamado e locais</h1>
          <p className="font-body text-sm text-[#241F1A]/50">
            Os tipos aparecem para quem abre um chamado; os locais organizam o prédio por setor.
          </p>
        </div>

        <AbasAdmin />

        {erro && (
          <div className="p-4 bg-red-500/10 border border-red-400/20 text-red-600 rounded-2xl text-sm font-body">
            {erro}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tipos de chamado */}
          <section className="bg-white rounded-2xl border border-[#241F1A]/10 p-6">
            <h2 className="font-serif text-xl text-[#241F1A] mb-4">Tipos de chamado</h2>
            <form onSubmit={adicionarTipo} className="flex gap-2 mb-4">
              <input
                className={`${fieldClass} max-w-[72px] text-center`}
                placeholder="🔧"
                title="Ícone (emoji, opcional)"
                value={novoIcone}
                onChange={(e) => setNovoIcone(e.target.value)}
              />
              <input
                className={fieldClass}
                placeholder="Novo tipo (ex: Marcenaria)"
                value={novoTipo}
                onChange={(e) => setNovoTipo(e.target.value)}
                required
              />
              <button type="submit" disabled={salvando} className={btnAdicionar}>Adicionar</button>
            </form>

            <div className="rounded-2xl border border-[#241F1A]/10 bg-[#FAF7F2]">
              {tipos.map((t) => (
                <div key={t.id} className={itemClass}>
                  <span className="text-base w-6 text-center">{t.icone || "🏷️"}</span>
                  <span className="font-body text-sm text-[#241F1A]">{t.nome}</span>
                  <button onClick={() => removerTipo(t)} disabled={salvando} className={btnRemover}>Remover</button>
                </div>
              ))}
              {tipos.length === 0 && (
                <p className="px-4 py-6 text-center font-body text-sm text-[#241F1A]/40">Nenhum tipo cadastrado.</p>
              )}
            </div>
          </section>

          {/* Locais */}
          <section className="bg-white rounded-2xl border border-[#241F1A]/10 p-6">
            <h2 className="font-serif text-xl text-[#241F1A] mb-4">Locais</h2>
            <form onSubmit={adicionarLocal} className="flex gap-2 mb-4">
              <input
                className={fieldClass}
                placeholder="Novo local (ex: Biblioteca)"
                value={novoLocal}
                onChange={(e) => setNovoLocal(e.target.value)}
                required
              />
              <select
                className={`${fieldClass} max-w-[150px]`}
                value={setorDoLocal}
                onChange={(e) => setSetorDoLocal(e.target.value)}
                title="Setor (opcional)"
              >
                <option value="">Sem setor</option>
                {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
              <button type="submit" disabled={salvando} className={btnAdicionar}>Adicionar</button>
            </form>

            <div className="rounded-2xl border border-[#241F1A]/10 bg-[#FAF7F2]">
              {locais.map((l) => (
                <div key={l.id} className={itemClass}>
                  <span className="text-base w-6 text-center">📍</span>
                  <div>
                    <p className="font-body text-sm text-[#241F1A]">{l.nome}</p>
                    {l.setor?.nome && <p className="font-body text-xs text-[#241F1A]/40">{l.setor.nome}</p>}
                  </div>
                  <button onClick={() => removerLocal(l)} disabled={salvando} className={btnRemover}>Remover</button>
                </div>
              ))}
              {locais.length === 0 && (
                <p className="px-4 py-6 text-center font-body text-sm text-[#241F1A]/40">Nenhum local cadastrado.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
