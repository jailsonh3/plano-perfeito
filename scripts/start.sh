#!/bin/sh
set -e
PORT="${PORT:-80}"
echo "✅ Iniciando servidor Express na porta $PORT"
exec node backend/server.js
