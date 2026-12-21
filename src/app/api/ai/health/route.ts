/**
 * GET /api/ai/health
 *
 * Health check REAL do Ollama — não retorna sucesso automaticamente.
 * Verifica:
 * 1. Se o Ollama está acessível (HTTP)
 * 2. Se o modelo de texto está instalado
 * 3. Se o modelo de visão está instalado
 * 4. Quais modelos estão carregados na memória agora
 * 5. Latência da verificação
 *
 * Também dispara warmup assíncrono quando tudo está OK.
 */
import { NextResponse } from "next/server";
import {
  OLLAMA_HOST,
  MODEL_TEXT,
  MODEL_VISION,
  isOllamaRunning,
  listModels,
  getLoadedModels,
  warmupModel,
} from "@/lib/ollama";

export const dynamic = "force-dynamic";

export async function GET() {
  const t0 = Date.now();

  // 1. Verifica se o serviço Ollama responde
  const running = await isOllamaRunning();
  const latencyMs = Date.now() - t0;

  if (!running) {
    return NextResponse.json(
      {
        status: "offline",
        model: MODEL_TEXT,
        visionModel: MODEL_VISION,
        host: OLLAMA_HOST,
        latencyMs,
        modelsInstalled: [],
        modelsLoaded: [],
        textModelReady: false,
        visionModelReady: false,
        hint: "Abra o aplicativo Ollama no Windows e aguarde alguns segundos. " +
              "Verifique se está rodando com: Invoke-RestMethod http://localhost:11434/api/tags",
      },
      { status: 503 }
    );
  }

  // 2. Lista modelos instalados
  const installed = await listModels();

  // 3. Modelos carregados na memória agora
  const loaded = await getLoadedModels();

  // 4. Verifica se os modelos necessários estão instalados
  const textReady = installed.some(m =>
    m === MODEL_TEXT || m.startsWith(MODEL_TEXT.split(":")[0])
  );
  const visionReady = installed.some(m =>
    m === MODEL_VISION || m.startsWith(MODEL_VISION.split(":")[0])
  );

  // 5. Warmup assíncrono (não bloqueia a resposta)
  if (textReady) void warmupModel(false);
  if (visionReady) void warmupModel(true);

  // Status geral
  const allReady = textReady && visionReady;
  const status = !textReady
    ? "model_missing"
    : allReady ? "ok" : "partial";

  const hints: string[] = [];
  if (!textReady) {
    hints.push(`Modelo de texto não instalado. Execute: ollama pull ${MODEL_TEXT}`);
  }
  if (!visionReady) {
    hints.push(`Modelo de visão não instalado. Execute: ollama pull ${MODEL_VISION}`);
  }
  if (loaded.length === 0 && allReady) {
    hints.push("Modelos não estão na memória — a primeira mensagem pode demorar ~15s para carregar.");
  }

  return NextResponse.json(
    {
      status,
      model: MODEL_TEXT,
      visionModel: MODEL_VISION,
      host: OLLAMA_HOST,
      latencyMs: Date.now() - t0,
      modelsInstalled: installed,
      modelsLoaded: loaded,
      textModelReady: textReady,
      visionModelReady: visionReady,
      hints: hints.length > 0 ? hints : undefined,
    },
    { status: allReady ? 200 : textReady ? 206 : 503 }
  );
}
