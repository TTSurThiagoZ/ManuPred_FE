// Setores / departamentos — rota: /setores (ADMIN_ROLE)
// Cadastra setores com um responsável e mostra os locais vinculados a cada um.

import { useCallback, useEffect, useState } from "react";

import Layout from "../../shared/components/Layout";
import AbasAdmin from "../../shared/components/AbasAdmin";
import { cadastroService } from "../../shared/services/cadastroService";
import { userService } from "../../shared/services/userService";
import { isEquipeTecnica, ADMIN } from "../../utils/perfis";

const fieldClass =
  "py-3 px-4 bg-white border border-[#241F1A]/10 rounded-2xl font-body text-sm text-[#241F1A] placeholder:text-[#241F1A]/30 outline-none transition focus:border-[#F39400] focus:ring-4 focus:ring-[#F39400]/10 [&>option]:bg-white";
const thClass = "font-body text-xs font-semibold text-[#241F1A]/50 uppercase tracking-wide px-5 py-3";

export default function SetoresPage() {
  const [setores, setSetores] = useState([]);
  const [locais, setLocais] = useState([]);
  const [responsaveis, setResponsaveis] = useState([]);
  const [erro, setErro] = useState("");
  const [carregado, setCarregado] = useState(false);

  const [nome, setNome] = useState("");
  const [responsavelId, setResponsavelId] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setErro("");
    try {
      const [listaSetores, listaLocais, usuarios] = await Promise.all([
        cadastroService.listarSetores(),
        cadastroService.listarLocais(),
        userService.findAll(),
      ]);
      setSetores(listaSetores || []);
      setLocais(listaLocais || []);
      // Responsável pode ser alguém da equipe técnica ou um admin
      setResponsaveis((usuarios || []).filter((u) => isEquipeTecnica(u.role) || u.role === ADMIN));
    } catch (error) {
      console.error("Erro ao carregar setores:", error);
      setErro(error.response?.data?.message || error.message || "Erro desconhecido");
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const adicionarSetor = async (e) => {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    try {
      await cadastroService.criarSetor({ nome: nome.trim(), responsavelId: responsavelId || null });
      setNome("");
      setResponsavelId("");
      await carregar();
    } catch (error) {
      console.error("Erro ao criar setor:", error);
      setErro(error.response?.data?.message || error.message || "Não foi possível criar o setor.");
    } finally {
      setSalvando(false);
    }
  };

  const removerSetor = async (setor) => {
    if (!window.confirm(`Remover o setor "${setor.nome}"?`)) return;
    setErro("");
    try {
      await cadastroService.removerSetor(setor.id);
      await carregar();
    } catch (error) {
      console.error("Erro ao remover setor:", error);
      setErro(error.response?.data?.message || error.message || "Não foi possível remover o setor.");
    }
  };

  // Locais cujo setor é este
  const locaisDoSetor = (setor) => locais.filter((l) => l.setor?.id === setor.id).map((l) => l.nome);

  return (
    <Layout>
      <div className="flex flex-col w-full px-8 md:px-16 py-12 gap-8 max-w-6xl mx-auto">
        <div>
          <h1 className="font-serif text-4xl text-[#241F1A] mb-2">Setores / departamentos</h1>
          <p className="font-body text-sm text-[#241F1A]/50">Cada setor agrupa locais do prédio e tem um responsável.</p>
        </div>

        <AbasAdmin />

        {erro && (
          <div className="p-4 bg-red-500/10 border border-red-400/20 text-red-600 rounded-2xl text-sm font-body">
            {erro}
          </div>
        )}

        <form onSubmit={adicionarSetor} className="flex flex-col sm:flex-row gap-3">
          <input
            className={`${fieldClass} flex-1`}
            placeholder="Novo setor (ex: Bloco C)"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
          <select className={`${fieldClass} sm:w-60`} value={responsavelId} onChange={(e) => setResponsavelId(e.target.value)}>
            <option value="">Sem responsável</option>
            {responsaveis.map((u) => <option key={u.id} value={u.id}>{u.nome ?? u.name}</option>)}
          </select>
          <button
            type="submit"
            disabled={salvando}
            className="font-body text-sm font-semibold bg-[#F39400] text-[#241F1A] rounded-2xl px-6 py-3 hover:bg-[#F39400]/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Adicionar setor
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#241F1A]/10 overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead>
              <tr className="border-b border-[#241F1A]/10 bg-[#241F1A]/[0.03]">
                <th className={thClass}>Setor</th>
                <th className={thClass}>Locais vinculados</th>
                <th className={thClass}>Responsável</th>
                <th className={thClass}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {setores.map((s) => {
                const locaisSetor = locaisDoSetor(s);
                return (
                  <tr key={s.id} className="border-b border-[#241F1A]/5 last:border-0 hover:bg-[#241F1A]/[0.03] transition-colors">
                    <td className="px-5 py-4 font-body text-sm text-[#241F1A] font-medium">{s.nome}</td>
                    <td className="px-5 py-4 font-body text-sm text-[#241F1A]/60">
                      {locaisSetor.length > 0 ? locaisSetor.join(", ") : "—"}
                    </td>
                    <td className="px-5 py-4 font-body text-sm text-[#241F1A]/60">{s.responsavel?.name ?? s.responsavel?.nome ?? "—"}</td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => removerSetor(s)}
                        className="font-body text-xs font-semibold text-red-600 border border-red-400/25 rounded-full px-3 py-1.5 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                );
              })}

              {carregado && setores.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center font-body text-sm text-[#241F1A]/50">
                    Nenhum setor cadastrado.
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
