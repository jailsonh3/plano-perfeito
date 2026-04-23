# syntax=docker/dockerfile:1.7

# ============================================
# Stage 1 — Build da aplicação (Vite + TanStack Start SPA)
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Instala dependências aproveitando cache de camadas
COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund || npm install --no-audit --no-fund

# Copia o código-fonte e gera o build de produção
COPY . .
RUN npm run build

# ============================================
# Stage 2 — Servidor Nginx (produção)
# ============================================
FROM nginx:1.27-alpine AS runner

# Labels úteis para o Coolify identificar a imagem
LABEL org.opencontainers.image.title="telecom-calc" \
      org.opencontainers.image.description="Calculadora de proporcionais Telecom" \
      org.opencontainers.image.source="https://github.com"

# Substitui a configuração padrão do Nginx
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os assets estáticos do build (TanStack Start SPA → dist/client)
COPY --from=builder /app/dist/client /usr/share/nginx/html

# Coolify faz proxy reverso para esta porta interna
EXPOSE 80

# Healthcheck para o Coolify monitorar o container
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]