# syntax=docker/dockerfile:1.7

# ============================================
# Stage 1 — Build (Vite + TanStack Start → Cloudflare Worker bundle)
# ============================================
FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .
RUN npm run build

# ============================================
# Stage 2 — Runtime (Wrangler serve o Worker SSR)
# ============================================
FROM node:20-bookworm-slim AS runner

LABEL org.opencontainers.image.title="telecom-calc" \
      org.opencontainers.image.description="Calculadora de proporcionais Telecom" \
      org.opencontainers.image.source="https://github.com"

WORKDIR /app

ENV NODE_ENV=production \
    PORT=80 \
    TZ=America/Sao_Paulo

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# Wrangler é o runtime oficial para Workers (suporta nodejs_compat)
RUN npm install -g wrangler@4 --no-audit --no-fund

# Copia o build (client + server worker + wrangler.json gerado)
COPY --from=builder /app/dist ./dist

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=5 \
  CMD wget -q --spider http://127.0.0.1:80/ || exit 1

# Sobe o Worker servindo o app (SSR + assets estáticos do dist/client)
CMD ["sh", "-c", "wrangler dev --config dist/server/wrangler.json --ip 0.0.0.0 --port ${PORT:-80} --no-show-interactive-dev-session"]