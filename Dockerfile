# --- Estágio 1: Build da aplicação ---
FROM node:24-alpine AS build

WORKDIR /app

# Copia arquivos de dependências primeiro (aproveita o cache do Docker)
COPY package*.json ./

# Instala as dependências
RUN npm i

# Copia todo o restante do código-fonte
COPY . .

# URL do backend embutida no build do Vite (tem prioridade sobre o .env)
# Ex.: docker build --build-arg VITE_API_BASE_URL=https://o3l1ibqnmb.execute-api.us-east-1.amazonaws.com/kipper -t <usuario>/kipperfe:latest .
ARG VITE_API_BASE_URL=https://o3l1ibqnmb.execute-api.us-east-1.amazonaws.com/kipper
ARG VITE_BASE_PATH=/kipper/
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH

# Compila a aplicação usando o Vite (geralmente gera a pasta /dist)
RUN npm run build

# --- Estágio 2: Servidor Web de Produção ---
FROM nginx:alpine

# Copia os arquivos estáticos gerados no estágio de build para o Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# SPA: qualquer rota desconhecida (ex.: /chamados ao dar F5) devolve o index.html
RUN printf 'server {\n  listen 80;\n  root /usr/share/nginx/html;\n  index index.html;\n  location / {\n    try_files $uri $uri/ /index.html;\n  }\n}\n' > /etc/nginx/conf.d/default.conf

# Expõe a porta 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]