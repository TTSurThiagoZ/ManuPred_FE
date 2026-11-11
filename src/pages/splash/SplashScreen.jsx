// Splash — rota: / (público)
// Mostra a marca por 1 segundo e manda para a tela inicial da role ou para o /login.

import { useEffect, useState } from 'react';
import { useUserStore } from '../../store/user';
import { useNavigate } from 'react-router-dom';
import { getPerfil } from '../../utils/perfis';

export default function SplashScreen() {
  const fetchMe = useUserStore((state) => state.fetchMe);
  const [carregando, setCarregando] = useState(false); // dispara o preenchimento da linha

  const navigate = useNavigate();
  useEffect(() => {
    // Começa a encher a linha logo depois de aparecer na tela
    const inicio = requestAnimationFrame(() => setCarregando(true));

    const timer = setTimeout(() => {
      // Sem token nem tenta o /me
      if (!localStorage.getItem('token')) {
        navigate('/login', { replace: true });
        return;
      }

      fetchMe()
        .then((user) => { navigate(getPerfil(user?.role).telaInicial, { replace: true }); })
        .catch(() => { navigate('/login', { replace: true }); });
    }, 1000); // Executa após 1 segundo (1000 ms)

    // Limpa o temporizador se o componente for desmontado antes de 1s
    return () => {
      cancelAnimationFrame(inicio);
      clearTimeout(timer);
    };
  }, [fetchMe, navigate]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#241F1A]">
      <img src="/kipper-logo.svg" alt="" className="w-12 h-12 mb-6" />

      <h1 className="font-serif text-5xl text-white tracking-tight">Kipper</h1>
      <p className="mt-2 font-body text-sm text-white/50">Sistema de Manutenção Predial</p>

      {/* Linha de carregamento: enche em 1 segundo, junto com o tempo da Splash */}
      <div className="mt-10 w-32 h-px bg-white/10 overflow-hidden" role="progressbar" aria-label="Carregando">
        <div
          className={`h-full bg-[#F39400] transition-[width] duration-1000 ease-out ${carregando ? 'w-full' : 'w-0'}`}
        />
      </div>
    </div>
  );
}
