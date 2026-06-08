#!/bin/sh
set -e

PORT="${PORT:-80}"
SERVER_ENTRY="dist/server/index.mjs"

if [ ! -d "dist/client" ] || [ ! -f "$SERVER_ENTRY" ]; then
  echo "⚠️  Build output not found. Running build..."
  npm run build
fi

if [ ! -f "$SERVER_ENTRY" ]; then
  echo "❌ Build completed but $SERVER_ENTRY still not found."
  exit 1
fi

echo "✅ Starting Node.js server with $SERVER_ENTRY on port $PORT"
exec node "$SERVER_ENTRY"
