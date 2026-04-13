$ErrorActionPreference = 'Stop'

if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
  Write-Host 'pnpm not found. Install pnpm first: npm install -g pnpm'
  exit 1
}

if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}

docker compose up -d
pnpm install
pnpm --dir prisma prisma generate

Write-Host 'Setup complete.'
Write-Host '1) Edit .env'
Write-Host '2) Run: pnpm dev:web'
Write-Host '3) Run: pnpm dev:api'
