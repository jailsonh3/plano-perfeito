# syntax=docker/dockerfile:1.7

# ============================================
# Stage 1 — Build
# ============================================
FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ============================================
# Stage 2 — Runtime (Express + SQLite)
# ============================================
FROM node:22-slim AS runner

LABEL org.opencontainers.image.title="telecom-calc" \
      org.opencontainers.image.description="Calculadora de proporcionais Telecom" \
      org.opencontainers.image.version="1.0.0" \
      org.opencontainers.image.vendor="Telecom Calc"

WORKDIR /app

ENV NODE_ENV=production \
    PORT=80 \
    TZ=America/Sao_Paulo

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

RUN cd backend && npm ci --no-audit --no-fund --omit=dev \
 && node database/importarClientes.js

COPY scripts/start.sh ./start.sh
RUN chmod +x ./start.sh

EXPOSE 80

CMD ["./start.sh"]
