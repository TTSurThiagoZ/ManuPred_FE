// Tela de Login — rota: /login (público)
// O acesso é só com a conta Google: o botão leva para o back-end, que faz o login no Google
// e volta para /oauth2/redirect (OAuth2Page), onde o token é salvo.
// Se a página do login for recarregada (F5), passa primeiro pela Splash (isso é feito no main.jsx).

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUserStore } from '../../store/user';
import { authService } from '../../shared/services/authService';
import { getPerfil } from '../../utils/perfis';
import { modoDemoAtivo, LOGINS_DEMO } from '../../demo/modoDemo';

// Logo oficial do Google ("G" colorido) para o botão de login
function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useUserStore((state) => state.login);

  // A OAuth2Page (ou o back-end) volta para /login?erro=google&motivo=... quando o login com Google falha
  const [erro, setErro] = useState(
    searchParams.get('erro') ? "Não foi possível entrar com o Google. Tente novamente." : ""
  );
  const motivo = searchParams.get('motivo'); // ex.: invalid_client (secret do Google errado/vazio)
  const [redirecionando, setRedirecionando] = useState(false);

  // Sai do site e vai para o login do Google (pelo back-end)
  const entrarComGoogle = () => {
    setErro("");
    setRedirecionando(true);
    window.location.href = authService.urlLoginGoogle();
  };

  // Só no modo demonstração (?demo=1): entra direto com um perfil de exemplo
  const entrarDemo = async (demoEmail) => {
    setErro("");
    try {
      const user = await login({ email: demoEmail, password: "demo" });
      navigate(getPerfil(user?.role).telaInicial, { replace: true });
    } catch (err) {
      setErro(err.response?.data?.message || err.message || "Não foi possível entrar.");
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#FAF7F2]">
      {/* Acesso */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-sm">
          <img src={`${import.meta.env.BASE_URL}kipper-logo.svg`} alt="Manutenção Predial" className="w-12 h-12 mb-8" />

          <span className="font-body text-xs font-semibold text-[#C96A00] uppercase tracking-[0.2em]">
            Acesso
          </span>
          <h1 className="font-serif text-4xl md:text-5xl text-[#241F1A] mt-3 mb-3 leading-[1.05]">
            Bem-vindo <br />de volta
          </h1>
          <p className="font-body text-[#241F1A]/50 text-base mb-10">
            Entre com a sua conta Google para acompanhar seus chamados de manutenção.
          </p>

          {erro && (
            <div className="mb-5 p-4 bg-red-500/10 border border-red-400/20 text-red-600 rounded-2xl text-sm font-body">
              {erro}
              {motivo && <span className="block text-xs text-red-600/70 mt-1">Motivo: {motivo}</span>}
            </div>
          )}

          <button
            type="button"
            onClick={entrarComGoogle}
            disabled={redirecionando}
            className="w-full flex items-center justify-center gap-3 rounded-2xl bg-white border border-[#241F1A]/15 text-[#241F1A] font-body font-semibold py-3.5 shadow-sm transition hover:bg-[#241F1A]/[0.03] hover:border-[#241F1A]/25 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            <LogoGoogle />
            {redirecionando ? "Abrindo o Google..." : "Entrar com Google"}
          </button>

          <p className="font-body text-xs text-[#241F1A]/40 mt-10 text-center">
            Acesso exclusivo para colaboradores autorizados.
          </p>

          {/* Só aparece no modo demonstração (?demo=1): atalhos para entrar com cada perfil */}
          {modoDemoAtivo && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {Object.keys(LOGINS_DEMO).map((demoEmail) => (
                <button
                  key={demoEmail}
                  type="button"
                  onClick={() => entrarDemo(demoEmail)}
                  className="font-body text-[11px] text-[#241F1A]/50 border border-[#241F1A]/10 rounded-full px-3 py-1 hover:bg-[#241F1A]/5 hover:text-[#241F1A] transition-colors cursor-pointer"
                >
                  {demoEmail.split("@")[0]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Painel ilustrativo (só decoração, não é dado da API) */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-linear-to-br from-[#FFF8EE] from-30% to-[#F7C98A] items-center justify-center p-16">

        <div className="relative z-10 flex flex-col items-center text-center max-w-sm">
          <h2 className="font-serif text-3xl text-[#241F1A] mb-4 leading-tight">
            Sistema de manutenção
          </h2>
          <p className="font-body text-base text-[#241F1A]/70 max-w-[300px] mb-12 leading-relaxed">
            Uma plataforma simples e prática para registrar solicitações e acompanhar o andamento dos chamados.
          </p>

          <div className="relative w-full max-w-[280px]">
            <div className="absolute -top-6 -right-5 rotate-12 z-20">
              <div className="w-14 h-14 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-lg shadow-black/5 flex items-center justify-center animate-[floatSoft_4s_ease-in-out_infinite]">
                <span className="material-symbols-outlined text-[#C96A00] text-2xl">task_alt</span>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-6 -rotate-12 z-20">
              <div className="w-12 h-12 rounded-full bg-white/80 backdrop-blur-md border border-white shadow-lg shadow-black/5 flex items-center justify-center animate-[floatSoft_5s_ease-in-out_infinite_0.6s]">
                <span className="material-symbols-outlined text-[#241F1A] text-xl">build</span>
              </div>
            </div>

            <div className="relative bg-white border border-[#241F1A]/10 rounded-2xl shadow-2xl shadow-black/10 p-5 -rotate-2 text-left">
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-600 animate-pulse" />
                  Em andamento
                </span>
                <span className="text-[10px] text-[#241F1A]/40 font-mono">#0512</span>
              </div>
              <p className="font-body text-sm font-semibold text-[#241F1A] mb-1">
                Ar-condicionado — Sala 12
              </p>
              <p className="font-body text-xs text-[#241F1A]/50 mb-3">
                Técnico a caminho · previsão 40 min
              </p>
              <div className="h-1.5 w-full bg-[#241F1A]/10 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-[#F39400] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
