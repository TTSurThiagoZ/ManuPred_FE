// Ponto de entrada do React — registra o service worker do Firebase e monta o <App />.

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
// Modo demonstração (só liga com ?demo=1 no endereço) — precisa vir antes de o app chamar a API
import "./demo/modoDemo";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}firebase-messaging-sw.js`)
      .then((reg) => console.log("SW registrado:", reg))
      .catch((err) => console.error("Erro ao registrar SW:", err));
  });
}

// Se a página do login foi recarregada (F5), começa pela Splash ("/"), que depois volta para o /login.
// Só vale para o recarregamento: abrir o /login pelo endereço ou pelo botão "Sair" não passa pela Splash.
const tipoNavegacao = performance.getEntriesByType("navigation")[0]?.type;
if (tipoNavegacao === "reload" && window.location.pathname === "/login") {
  window.history.replaceState(null, "", "/");
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
  
      <App />
    
  </React.StrictMode>
);