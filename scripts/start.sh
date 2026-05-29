#!/bin/sh
set -e

PORT="${PORT:-80}"
WRANGLER_CONFIG="dist/server/wrangler.json"

if [ ! -d "dist/client" ] || [ ! -f "$WRANGLER_CONFIG" ]; then
  echo "⚠️  Build output not found. Running build..."
  npm run build
fi

if [ ! -f "$WRANGLER_CONFIG" ]; then
  echo "❌ Build completed but $WRANGLER_CONFIG still not found."
  exit 1
fi

echo "✅ Starting wrangler with $WRANGLER_CONFIG on port $PORT"
exec npx wrangler dev --config "$WRANGLER_CONFIG" --ip 0.0.0.0 --port "$PORT" --no-show-interactive-dev-session
