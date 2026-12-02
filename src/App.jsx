import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Importação das Páginas
import SplashScreen from './pages/splash/SplashScreen';
import LoginPage from './pages/login/LoginPage';
import OAuth2Page from './pages/oauth2/OAuth2Page';
import ChamadosPage from './pages/chamados/ChamadosPage';
import ChamadoDetailPage from './pages/chamados/[id]/ChamadoDetailPage';
import NovoChamadoPage from './pages/novochamado/NovoChamadoPage';
import RotaProtegida from './shared/components/RotaProtegida';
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

          {/* Usuário (qualquer perfil logado) */}
          <Route path="/chamados" element={<RotaProtegida><ChamadosPage /></RotaProtegida>} />
          <Route path="/chamados/novo" element={<RotaProtegida><NovoChamadoPage /></RotaProtegida>} />
          <Route path="/chamados/:id" element={<RotaProtegida><ChamadoDetailPage /></RotaProtegida>} />

          {/* Telas de técnico/admin (Painel, Finalizados, Todos os Chamados, Usuários):
              os arquivos existem em src/pages, mas importam funções que faltam no
              src/utils/chamados.js do repositório (getStatusMeta, formatarData...) e
              quebrariam o build. Até o utils certo subir, mandam para /chamados
              (sem isso o técnico/admin ficaria preso num loop entre / e /painel). */}
          <Route path="/painel" element={<Navigate to="/chamados" replace />} />
          <Route path="/finalizados" element={<Navigate to="/chamados" replace />} />
          <Route path="/todoschamados" element={<Navigate to="/chamados" replace />} />
          <Route path="/usuarios" element={<Navigate to="/chamados" replace />} />

          {/* Redirecionamento de segurança para rotas desconhecidas */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </LoadingProvider>
  );
}

export default App;
