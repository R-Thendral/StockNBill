# Run StockNBill locally on Windows
$ErrorActionPreference = 'Stop'

if (-not (Test-Path -Path .env)) {
  Write-Host '.env file not found. Copy .env.example to .env and update the database values before running.' -ForegroundColor Yellow
  exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Host 'npm is not installed or not available in PATH.' -ForegroundColor Red
  exit 1
}

Write-Host 'Installing dependencies...' -ForegroundColor Cyan
npm install

Write-Host 'Starting server on port 4000...' -ForegroundColor Cyan
npm start
