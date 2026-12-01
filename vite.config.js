import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Na AWS o site fica em https://<api-gateway>/kipper/ (API Gateway com prefixo /kipper).
// Sem o "base", o build gera /assets/... e o navegador busca fora do /kipper -> 404 e tela branca.
// Em "npm run dev" continua na raiz (http://localhost:5173/).
export default defineConfig(({ command }) => ({
  base: command === "build" ? (process.env.VITE_BASE_PATH || "/kipper/") : "/",
  plugins: [react(), tailwindcss()],
}));