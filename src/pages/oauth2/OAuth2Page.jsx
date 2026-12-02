// Retorno do login com Google — rota: /oauth2/redirect (público)
// O back-end redireciona com ?token=...; a tela salva o token, carrega o /me e manda para a tela inicial da role.

import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUserStore } from '../../store/user';
import { getPerfil } from '../../utils/perfis';

export default function OAuth2Page() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fetchMe = useUserStore((state) => state.fetchMe);

  useEffect(() => {
    // O back-end pode mandar o token como ?token=... ou ?access_token=...
    const token = searchParams.get('token') || searchParams.get('access_token');

    // Sem token (ou o Google recusou): volta para o login mostrando o aviso de erro
    if (!token) {
      navigate('/login?erro=google', { replace: true });
      return;
    }

    localStorage.setItem('token', token);
    fetchMe()
      .then((user) => navigate(getPerfil(user?.role).telaInicial, { replace: true }))
      .catch(() => {
        localStorage.removeItem('token');
        navigate('/login?erro=google', { replace: true });
      });
  }, [searchParams, navigate, fetchMe]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF7F2]">
      <p className="font-body text-sm text-[#241F1A]/50">Entrando...</p>
    </div>
  );
}
