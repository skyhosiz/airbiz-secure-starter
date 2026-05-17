$ErrorActionPreference = "Stop"
function New-RandomBytes {
  param([int]$Length)
  $bytes = New-Object byte[] $Length
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $rng.GetBytes($bytes)
    return $bytes
  }
  finally {
    if ($rng) {
      $rng.Dispose()
    }
  }
}
function New-Base64Secret {
  [Convert]::ToBase64String((New-RandomBytes 32))
}
function New-RandomPassword {
  $alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+"
  $chars = [char[]]::new(32)
  $bytes = New-RandomBytes 32
  for ($i = 0; $i -lt $chars.Length; $i++) {
    $chars[$i] = $alphabet[$bytes[$i] % $alphabet.Length]
  }
  -join $chars
}
$repoRoot = (& git rev-parse --show-toplevel 2>$null)
if (-not $repoRoot) {
  throw "Run this script from inside the Airbiz git repository."
}
Set-Location $repoRoot
$secretDir = Join-Path $repoRoot ".local/secrets"
$envPath = Join-Path $secretDir "airbiz-staging-demo.env"
$inventoryPath = Join-Path $secretDir "airbiz-staging-demo-inventory.txt"
& git check-ignore -q -- ".local/secrets/airbiz-staging-demo.env"
if ($LASTEXITCODE -ne 0) {
  throw ".local is not ignored by git. Update .gitignore before generating secrets."
}
New-Item -ItemType Directory -Force -Path $secretDir | Out-Null
$secrets = [ordered]@{
  DATABASE_URL = "<DATABASE_URL_STORED_IN_SECRET_STORE>"
  SESSION_SECRET = New-Base64Secret
  MFA_TOTP_ENCRYPTION_KEY = New-Base64Secret
  COOKIE_OR_AUTH_SECRET = New-Base64Secret
  APP_BASE_URL = "<APP_BASE_URL>"
  API_BASE_URL = "<API_BASE_URL>"
  CORS_ALLOWED_ORIGIN = "<CORS_ALLOWED_ORIGIN>"
  APP_ENV = "staging-demo"
  UPLOAD_LOCAL_DIR = "<UPLOAD_LOCAL_DIR>"
  OWNER_TEMP_PASSWORD = New-RandomPassword
  ADMIN_TEMP_PASSWORD = New-RandomPassword
  DISPATCHER_TEMP_PASSWORD = New-RandomPassword
  ACCOUNTANT_TEMP_PASSWORD = New-RandomPassword
  TECHNICIAN_TEMP_PASSWORD = New-RandomPassword
  REAL_CUSTOMER_DATA = "BLOCKED"
  REAL_LINE_TOKEN = "BLOCKED_NOT_USED"
  PAYMENT_GATEWAY_SECRET = "BLOCKED_NOT_USED"
  BANK_API_CREDENTIALS = "BLOCKED_NOT_USED"
  OCR_PROVIDER_KEY = "BLOCKED_NOT_USED"
  PRODUCTION_DATABASE_URL = "BLOCKED_NOT_USED"
  PRODUCTION_UPLOAD_PATH = "BLOCKED_NOT_USED"
}
$envLines = foreach ($item in $secrets.GetEnumerator()) {
  "$($item.Key)=$($item.Value)"
}
Set-Content -LiteralPath $envPath -Value $envLines -Encoding utf8
$inventoryLines = @(
  "SESSION_SECRET_LABEL=.local/secrets/airbiz-staging-demo.env:SESSION_SECRET",
  "MFA_TOTP_ENCRYPTION_KEY_LABEL=.local/secrets/airbiz-staging-demo.env:MFA_TOTP_ENCRYPTION_KEY",
  "COOKIE_OR_AUTH_SECRET_LABEL=.local/secrets/airbiz-staging-demo.env:COOKIE_OR_AUTH_SECRET",
  "DATABASE_URL_SECRET_LABEL=.local/secrets/airbiz-staging-demo.env:DATABASE_URL",
  "OWNER_PASSWORD_MANAGER_LABEL=operator-password-manager:airbiz/staging-demo/owner",
  "ADMIN_PASSWORD_MANAGER_LABEL=operator-password-manager:airbiz/staging-demo/admin",
  "DISPATCHER_PASSWORD_MANAGER_LABEL=operator-password-manager:airbiz/staging-demo/dispatcher",
  "ACCOUNTANT_PASSWORD_MANAGER_LABEL=operator-password-manager:airbiz/staging-demo/accountant",
  "TECHNICIAN_PASSWORD_MANAGER_LABEL=operator-password-manager:airbiz/staging-demo/technician",
  "UPLOAD_LOCAL_DIR_LABEL=.local/secrets/airbiz-staging-demo.env:UPLOAD_LOCAL_DIR",
  "APP_BASE_URL_LABEL=.local/secrets/airbiz-staging-demo.env:APP_BASE_URL",
  "API_BASE_URL_LABEL=.local/secrets/airbiz-staging-demo.env:API_BASE_URL",
  "CORS_ALLOWED_ORIGIN_LABEL=.local/secrets/airbiz-staging-demo.env:CORS_ALLOWED_ORIGIN",
  "REAL_CUSTOMER_DATA=BLOCKED",
  "REAL_LINE_TOKEN=BLOCKED_NOT_USED",
  "PAYMENT_GATEWAY_SECRET=BLOCKED_NOT_USED",
  "BANK_API_CREDENTIALS=BLOCKED_NOT_USED",
  "OCR_PROVIDER_KEY=BLOCKED_NOT_USED",
  "PRODUCTION_DATABASE_URL=BLOCKED_NOT_USED",
  "PRODUCTION_UPLOAD_PATH=BLOCKED_NOT_USED"
)
Set-Content -LiteralPath $inventoryPath -Value $inventoryLines -Encoding utf8
Write-Host "Generated local staging/demo secret files without printing values."
Write-Host "Env file: .local/secrets/airbiz-staging-demo.env"
Write-Host "Inventory file: .local/secrets/airbiz-staging-demo-inventory.txt"
Write-Host "Copy generated values to the operator password manager, then share labels only."
