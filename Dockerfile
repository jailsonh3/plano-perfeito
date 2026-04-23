# syntax=docker/dockerfile:1.7

# ============================================
# Stage 1 — Build
# ============================================
FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .
RUN npm run build

# ============================================
# Stage 2 — Runtime (Wrangler local — workerd via node_modules)
# ============================================
FROM node:20-bookworm-slim AS runner

LABEL org.opencontainers.image.title="telecom-calc" \
      org.opencontainers.image.description="Calculadora de proporcionais Telecom"

WORKDIR /app

ENV NODE_ENV=production \
    PORT=80 \
    TZ=America/Sao_Paulo

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates wget \
 && rm -rf /var/lib/apt/lists/*

# Copia o build (client + server worker + wrangler.json gerado)
COPY --from=builder /app/dist ./dist

# Instala Wrangler LOCALMENTE (não global) para que o binário workerd
# em node_modules/@cloudflare/workerd-linux-64/bin/workerd seja resolvido
RUN echo '{"name":"runner","private":true}' > package.json \
 && npm install wrangler@4 --no-audit --no-fund --save-exact

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=45s --retries=5 \
  CMD wget -q --spider http://127.0.0.1:80/ || exit 1

# Sobe o Worker servindo o app (SSR + assets estáticos)
CMD ["sh", "-c", "npx wrangler dev --config dist/server/wrangler.json --ip 0.0.0.0 --port ${PORT:-80} --no-show-interactive-dev-session"]
