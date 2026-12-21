# ─────────────────────────────────────────────────────────────────
# Petto — Setup Ollama (Windows PowerShell)
# Instala e aquece os modelos necessários para a IA local.
# ─────────────────────────────────────────────────────────────────

Write-Host "🐾 Petto — Configurando Ollama..." -ForegroundColor Cyan

# 1. Verifica se o Ollama está instalado
if (-not (Get-Command "ollama" -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Ollama não encontrado. Baixe em: https://ollama.com/download" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Ollama encontrado." -ForegroundColor Green

# 2. Inicia o servidor Ollama em background (se não estiver rodando)
$ollamaRunning = try {
    $r = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    $r.StatusCode -eq 200
} catch { $false }

if (-not $ollamaRunning) {
    Write-Host "⏳ Iniciando ollama serve em background..." -ForegroundColor Yellow
    Start-Process "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    Write-Host "✓ Ollama iniciado." -ForegroundColor Green
} else {
    Write-Host "✓ Ollama já está rodando." -ForegroundColor Green
}

# 3. Pull dos modelos
Write-Host ""
Write-Host "📥 Baixando modelo de texto: qwen2.5:3b (~2 GB)..." -ForegroundColor Cyan
ollama pull qwen2.5:3b
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Falha ao baixar qwen2.5:3b" -ForegroundColor Red; exit 1 }
Write-Host "✓ qwen2.5:3b pronto." -ForegroundColor Green

Write-Host ""
Write-Host "📥 Baixando modelo de visão: moondream:latest (~828 MB)..." -ForegroundColor Cyan
ollama pull moondream:latest
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Falha ao baixar moondream" -ForegroundColor Red; exit 1 }
Write-Host "✓ moondream pronto." -ForegroundColor Green

# 4. Warmup — mantém os modelos carregados na memória
Write-Host ""
Write-Host "🔥 Aquecendo modelos (keep_alive=30m)..." -ForegroundColor Cyan

$warmupText = @{
    model    = "qwen2.5:3b"
    messages = @(@{ role = "user"; content = "ok" })
    stream   = $false
    keep_alive = "30m"
    options  = @{ num_predict = 1 }
} | ConvertTo-Json -Depth 5

$warmupVision = @{
    model    = "moondream:latest"
    messages = @(@{ role = "user"; content = "ok" })
    stream   = $false
    keep_alive = "30m"
    options  = @{ num_predict = 1 }
} | ConvertTo-Json -Depth 5

try {
    Invoke-RestMethod -Uri "http://localhost:11434/api/chat" -Method POST -Body $warmupText -ContentType "application/json" -TimeoutSec 30 | Out-Null
    Write-Host "✓ qwen2.5:3b aquecido." -ForegroundColor Green
} catch { Write-Host "⚠ Warmup de texto falhou (não crítico)." -ForegroundColor Yellow }

try {
    Invoke-RestMethod -Uri "http://localhost:11434/api/chat" -Method POST -Body $warmupVision -ContentType "application/json" -TimeoutSec 30 | Out-Null
    Write-Host "✓ moondream aquecido." -ForegroundColor Green
} catch { Write-Host "⚠ Warmup de visão falhou (não crítico)." -ForegroundColor Yellow }

# 5. Resumo
Write-Host ""
Write-Host "─────────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host "✅ Petto Ollama configurado!" -ForegroundColor Green
Write-Host "   Modelos instalados:" -ForegroundColor Gray
ollama list
Write-Host ""
Write-Host "   Para iniciar o app: npm run dev" -ForegroundColor Gray
Write-Host "─────────────────────────────────────────────────" -ForegroundColor DarkGray
