import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.VITE_APP_PUBLIC_URL || ''}/firebase-messaging-sw.js`)
      .then((reg) => console.log("SW registrado:", reg))
      .catch((err) => console.error("Erro ao registrar SW:", err));
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
  
      <App />
    
  </React.StrictMode>
);