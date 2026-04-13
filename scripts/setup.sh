#!/usr/bin/env bash
set -euo pipefail

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm not found. Install pnpm first: npm install -g pnpm"
  exit 1
fi

cp -n .env.example .env || true
docker compose up -d
pnpm install
pnpm --dir prisma prisma generate

echo "Setup complete."
echo "1) Edit .env"
echo "2) Run: pnpm dev:web"
echo "3) Run: pnpm dev:api"
