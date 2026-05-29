#!/bin/sh
set -e

if [ ! -f "dist/server/wrangler.json" ]; then
  echo "⚠️  dist/server/wrangler.json not found. Running build..."
  npm run build
fi

if [ ! -f "dist/server/wrangler.json" ]; then
  echo "❌ Build completed but dist/server/wrangler.json still not found."
  echo "   dist contents:"
  ls -la dist/ 2>/dev/null || echo "   (dist directory missing)"
  exit 1
fi

echo "✅ Starting wrangler with dist/server/wrangler.json"
exec npx wrangler@4 dev --config dist/server/wrangler.json --ip 0.0.0.0 --port "${PORT:-3000}" --no-show-interactive-dev-session
