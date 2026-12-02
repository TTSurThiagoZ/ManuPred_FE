import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Importação das Páginas
import SplashScreen from './pages/splash/SplashScreen';
import LoginPage from './pages/login/LoginPage';
import OAuth2Page from './pages/oauth2/OAuth2Page';
import ChamadosPage from './pages/chamados/ChamadosPage';
import ChamadoDetailPage from './pages/chamados/[id]/ChamadoDetailPage';
import NovoChamadoPage from './pages/novochamado/NovoChamadoPage';
import PainelPage from './pages/painel/PainelPage';
import FinalizadosPage from './pages/finalizados/FinalizadosPage';
import TodosChamadosPage from './pages/todoschamados/TodosChamadosPage';
import UsuariosPage from './pages/usuarios/UsuariosPage';
import TiposLocaisPage from './pages/tiposlocais/TiposLocaisPage';
import SetoresPage from './pages/setores/SetoresPage';
import SlaPage from './pages/sla/SlaPage';
import RelatoriosPage from './pages/relatorios/RelatoriosPage';
import RotaProtegida from './shared/components/RotaProtegida';
import { USUARIO, EQUIPE_TECNICA, ADMIN } from './utils/perfis';
import { LoadingProvider } from './context/ContextProvider';
import { Modal } from './shared/components/Modal';

// "/kipper" na AWS (vem do "base" do vite.config.js); "" no npm run dev
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '');

function App() {
  return (
    <LoadingProvider>
      {/* Modal global de carregamento acionado pelo interceptor */}
      <Modal />

      <Router basename={BASENAME}>
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<SplashScreen />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/oauth2/redirect" element={<OAuth2Page />} />

          {/* Usuário */}
          <Route path="/chamados" element={<RotaProtegida permitido={[USUARIO]}><ChamadosPage /></RotaProtegida>} />
          <Route path="/chamados/novo" element={<RotaProtegida permitido={[USUARIO, ADMIN]}><NovoChamadoPage /></RotaProtegida>} />
          {/* Detalhe do chamado — qualquer perfil logado */}
          <Route path="/chamados/:id" element={<RotaProtegida><ChamadoDetailPage /></RotaProtegida>} />

          {/* Técnico e supervisor */}
          <Route path="/painel" element={<RotaProtegida permitido={EQUIPE_TECNICA}><PainelPage /></RotaProtegida>} />
          <Route path="/finalizados" element={<RotaProtegida permitido={EQUIPE_TECNICA}><FinalizadosPage /></RotaProtegida>} />

          {/* Admin */}
          <Route path="/todoschamados" element={<RotaProtegida permitido={[ADMIN]}><TodosChamadosPage /></RotaProtegida>} />
          <Route path="/usuarios" element={<RotaProtegida permitido={[ADMIN]}><UsuariosPage /></RotaProtegida>} />
          <Route path="/tiposlocais" element={<RotaProtegida permitido={[ADMIN]}><TiposLocaisPage /></RotaProtegida>} />
          <Route path="/setores" element={<RotaProtegida permitido={[ADMIN]}><SetoresPage /></RotaProtegida>} />
          <Route path="/sla" element={<RotaProtegida permitido={[ADMIN]}><SlaPage /></RotaProtegida>} />
          <Route path="/relatorios" element={<RotaProtegida permitido={[ADMIN]}><RelatoriosPage /></RotaProtegida>} />

          {/* Redirecionamento de segurança para rotas desconhecidas */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </LoadingProvider>
  );
}

export default App;
