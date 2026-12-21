#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────
# Petto — Setup Ollama (Linux / macOS)
# Instala e aquece os modelos necessários para a IA local.
# ─────────────────────────────────────────────────────────────────

set -e
CYAN='\033[0;36m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${CYAN}🐾 Petto — Configurando Ollama...${NC}"

# 1. Verifica instalação
if ! command -v ollama &> /dev/null; then
  echo -e "${RED}❌ Ollama não encontrado. Instale via: curl -fsSL https://ollama.com/install.sh | sh${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Ollama encontrado.${NC}"

# 2. Inicia servidor se necessário
if ! curl -sf http://localhost:11434/api/tags > /dev/null 2>&1; then
  echo -e "${YELLOW}⏳ Iniciando ollama serve em background...${NC}"
  ollama serve &> /tmp/ollama.log &
  sleep 3
  echo -e "${GREEN}✓ Ollama iniciado (PID $!).${NC}"
else
  echo -e "${GREEN}✓ Ollama já está rodando.${NC}"
fi

# 3. Pull dos modelos
echo ""
echo -e "${CYAN}📥 Baixando qwen2.5:3b (~2 GB)...${NC}"
ollama pull qwen2.5:3b
echo -e "${GREEN}✓ qwen2.5:3b pronto.${NC}"

echo ""
echo -e "${CYAN}📥 Baixando moondream:latest (~828 MB)...${NC}"
ollama pull moondream:latest
echo -e "${GREEN}✓ moondream pronto.${NC}"

# 4. Warmup
echo ""
echo -e "${CYAN}🔥 Aquecendo modelos (keep_alive=30m)...${NC}"

warmup() {
  curl -sf http://localhost:11434/api/chat \
    -H "Content-Type: application/json" \
    -d "{\"model\":\"$1\",\"messages\":[{\"role\":\"user\",\"content\":\"ok\"}],\"stream\":false,\"keep_alive\":\"30m\",\"options\":{\"num_predict\":1}}" \
    --max-time 30 > /dev/null 2>&1 && echo -e "${GREEN}✓ $1 aquecido.${NC}" || echo -e "${YELLOW}⚠ Warmup de $1 falhou (não crítico).${NC}"
}

warmup "qwen2.5:3b"
warmup "moondream:latest"

# 5. Resumo
echo ""
echo "─────────────────────────────────────────────────"
echo -e "${GREEN}✅ Petto Ollama configurado!${NC}"
echo "   Modelos instalados:"
ollama list
echo ""
echo "   Para iniciar o app: npm run dev"
echo "─────────────────────────────────────────────────"
