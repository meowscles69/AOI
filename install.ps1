# aoi installer for Windows
# Usage: irm https://aoi-ai.github.io/aoi/install.ps1 | iex

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "  aoi installer" -ForegroundColor Cyan
Write-Host ""

# check node
try {
    $nodeVersion = (node --version 2>&1).ToString().TrimStart("v")
    $nodeMajor = [int]($nodeVersion.Split(".")[0])
    if ($nodeMajor -lt 22) {
        Write-Host "  x Node.js 22+ required (found v$nodeVersion)" -ForegroundColor Red
        Write-Host "    install from https://nodejs.org"
        exit 1
    }
    Write-Host "  v Node.js v$nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  x Node.js not found" -ForegroundColor Red
    Write-Host "    install from https://nodejs.org"
    exit 1
}

# check npm
try {
    npm --version | Out-Null
    Write-Host "  v npm found" -ForegroundColor Green
} catch {
    Write-Host "  x npm not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "  installing aoi..." -ForegroundColor Gray

npm install -g aoi 2>&1 | Where-Object { $_ -notmatch "^npm warn" }

# verify
try {
    $aoiVersion = aoi --version 2>&1
    Write-Host ""
    Write-Host "  v aoi installed ($aoiVersion)" -ForegroundColor Green
    Write-Host ""
    Write-Host "  run " -NoNewline
    Write-Host "aoi" -ForegroundColor Cyan -NoNewline
    Write-Host " to get started"
    Write-Host ""
} catch {
    Write-Host "  x install failed -- try: npm install -g aoi" -ForegroundColor Red
    exit 1
}
