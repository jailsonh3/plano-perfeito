# syntax=docker/dockerfile:1.7

# ============================================
# Stage 1 — Build
# ============================================
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .
RUN npm run build

# ============================================
# Stage 2 — Runtime (Node.js server via Nitro)
# ============================================
FROM node:22-bookworm-slim AS runner

LABEL org.opencontainers.image.title="telecom-calc" \
      org.opencontainers.image.description="Calculadora de proporcionais Telecom" \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.url="https://github.com/yourusername/fin-tool" \
      org.opencontainers.image.source="https://github.com/yourusername/fin-tool" \
      org.opencontainers.image.vendor="Telecom Calc"

WORKDIR /app

ENV NODE_ENV=production \
    PORT=80 \
    TZ=America/Sao_Paulo

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Copia o build (client + server)
COPY --from=builder /app/dist ./dist

# Sobe o servidor Node.js
COPY scripts/start.sh ./start.sh
RUN chmod +x ./start.sh
CMD ["./start.sh"]
