# ============================================
# Stage 1 — Build da aplicação
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Instala dependências (usa cache do Docker)
COPY package.json package-lock.json* bun.lockb* ./
RUN npm ci || npm install

# Copia o código e gera o build de produção
COPY . .
RUN npm run build

# ============================================
# Stage 2 — Servidor Nginx (produção)
# ============================================
FROM nginx:1.27-alpine AS runner

# Remove config padrão e copia a nossa
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os arquivos estáticos do build
# TanStack Start (SPA mode) gera os assets em dist/client
COPY --from=builder /app/dist/client /usr/share/nginx/html

EXPOSE 80

# Healthcheck simples
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]