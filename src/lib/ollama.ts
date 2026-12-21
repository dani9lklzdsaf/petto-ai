/**
 * Petto — Cliente Ollama (único, centralizado)
 *
 * DIAGNÓSTICO DO AMBIENTE:
 * - RAM disponível: ~7.7 GB total, ~0.3 GB livre com outros processos
 * - qwen2.5:3b exige ~2 GB — rodando 100% em CPU (size_vram=0)
 * - Cold start: 8-18s (modelo sendo paginado do disco)
 * - Modelo aquecido (keep_alive ativo): 2-5s por resposta
 *
 * ESTRATÉGIA:
 * - keep_alive=10m (curto para não desperdiçar RAM, mas suficiente por sessão)
 * - num_predict=250 (respostas concisas, tokens suficientes, mais rápido)
 * - num_ctx=1024 (contexto menor = menos RAM = mais rápido neste hardware)
 * - Timeout = 90s (necessário para cold start + geração em CPU pura)
 * - Retry 1x com prompt mínimo se resposta vier vazia ou inválida
 * - Rejeita respostas compostas só de pontuação/símbolos
 */

export const OLLAMA_HOST =
  process.env.OLLAMA_HOST ?? "http://localhost:11434";

export const MODEL_TEXT =
  process.env.OLLAMA_MODEL_TEXT ??
  process.env.OLLAMA_MODEL      ??
  "qwen2.5:3b";

export const MODEL_VISION =
  process.env.OLLAMA_MODEL_VISION ??
  process.env.OLLAMA_VISION_MODEL ??
  "moondream:latest";

// 10 min: mantém o modelo carregado durante uma sessão típica sem desperdiçar RAM
const KEEP_ALIVE      = process.env.OLLAMA_KEEP_ALIVE ?? "10m";
// 90s: necessário porque o cold start em CPU pode levar 8-18s + geração
const REQUEST_TIMEOUT = 90_000;

export interface OllamaMessage {
  role:    "system" | "user" | "assistant";
  content: string;
  images?: string[];
}

export interface OllamaChatResponse {
  content: string;
}

/* ── Padrões de resposta inválida ────────────────────────────────── */
const INVALID_PATTERNS = [
  /^[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~\s]*$/, // só pontuação/símbolos
  /^!!!+$/,                                           // só exclamações
  /^\.{3,}$/,                                         // só reticências
  /^\s*$/,                                             // só espaços
];

function isInvalidResponse(text: string): boolean {
  if (!text || text.length < 5) return true;
  return INVALID_PATTERNS.some(p => p.test(text.trim()));
}

/* ── Verificação de disponibilidade ─────────────────────────────── */
export async function isOllamaRunning(): Promise<boolean> {
  try {
    const r = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: AbortSignal.timeout(3_000),
    });
    return r.ok;
  } catch {
    return false;
  }
}

export async function listModels(): Promise<string[]> {
  try {
    const r = await fetch(`${OLLAMA_HOST}/api/tags`, {
      signal: AbortSignal.timeout(5_000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as { models?: { name: string }[] };
    return (data.models ?? []).map(m => m.name);
  } catch {
    return [];
  }
}

/** Verifica se um modelo específico está disponível localmente */
export async function isModelAvailable(modelName: string): Promise<boolean> {
  const models = await listModels();
  // Aceita "qwen2.5:3b" para "qwen2.5:3b" E "moondream" para "moondream:latest"
  return models.some(m =>
    m === modelName ||
    m.startsWith(modelName.split(":")[0])
  );
}

/** Verifica se um modelo está carregado na memória (ps) */
export async function getLoadedModels(): Promise<string[]> {
  try {
    const r = await fetch(`${OLLAMA_HOST}/api/ps`, {
      signal: AbortSignal.timeout(3_000),
    });
    if (!r.ok) return [];
    const data = (await r.json()) as { models?: { name: string; expires_at: string }[] };
    const now = new Date();
    return (data.models ?? [])
      .filter(m => new Date(m.expires_at) > now)
      .map(m => m.name);
  } catch {
    return [];
  }
}

/** Warmup: carrega o modelo na RAM com um prompt mínimo */
export async function warmupModel(hasImage = false): Promise<void> {
  const model = hasImage ? MODEL_VISION : MODEL_TEXT;
  try {
    await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "ok" }],
        stream: false,
        keep_alive: KEEP_ALIVE,
        options: { num_predict: 1, num_ctx: 128 },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });
    console.info(`[Ollama] Warmup concluído: ${model}`);
  } catch (err) {
    console.warn(`[Ollama] Warmup falhou para ${model}:`, err instanceof Error ? err.message : err);
  }
}

/* ── Chat principal (stream: false) ─────────────────────────────── */
export async function ollamaChat(
  messages: OllamaMessage[],
  hasImage = false
): Promise<OllamaChatResponse> {
  const model = hasImage ? MODEL_VISION : MODEL_TEXT;

  // Para visão (moondream) precisamos de mais tokens pois as respostas tendem a ser menores
  const numPredict = hasImage ? 400 : 250;
  // Contexto menor = mais rápido em hardware com pouca RAM
  const numCtx = 1024;

  const payload = {
    model,
    messages,
    stream: false,
    keep_alive: KEEP_ALIVE,
    options: {
      temperature:  0.4,
      num_ctx:      numCtx,
      num_predict:  numPredict,
      top_p:        0.9,
      repeat_penalty: 1.1,  // evita loops de repetição que causam timeouts
    },
  };

  async function attemptChat(msgs: OllamaMessage[], predict: number): Promise<string> {
    const p = { ...payload, messages: msgs, options: { ...payload.options, num_predict: predict } };
    let res: Response;

    try {
      res = await fetch(`${OLLAMA_HOST}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      });
    } catch (err) {
      if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
        throw new OllamaTimeoutError();
      }
      throw new OllamaOfflineError();
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 404 && text.toLowerCase().includes("model")) {
        throw new OllamaModelNotFoundError(model);
      }
      throw new Error(`Ollama retornou HTTP ${res.status}: ${text.slice(0, 200)}`);
    }

    const data = (await res.json()) as {
      message?: { content?: string };
      error?:   string;
    };

    if (data.error) throw new Error(`Ollama erro: ${data.error}`);
    return data.message?.content?.trim() ?? "";
  }

  // Primeira tentativa
  let content = await attemptChat(messages, numPredict);

  // Retry com prompt mínimo se resposta inválida
  if (isInvalidResponse(content)) {
    console.warn(`[Ollama] Resposta inválida ("${content.slice(0, 30)}") — tentando com prompt reduzido`);

    // Mantém apenas system + última mensagem do usuário
    const minimalMsgs = [
      messages[0], // system
      messages[messages.length - 1], // última mensagem user
    ];

    content = await attemptChat(minimalMsgs, 200);
  }

  if (isInvalidResponse(content)) {
    throw new OllamaEmptyResponseError(content);
  }

  return { content };
}

/* ── Utilitários ─────────────────────────────────────────────────── */
export async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  return Buffer.from(buf).toString("base64");
}

export function dataUrlToBase64(dataUrl: string): string {
  const idx = dataUrl.indexOf(",");
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

/* ── Classes de erro ─────────────────────────────────────────────── */
export class OllamaOfflineError extends Error {
  code = "OLLAMA_OFFLINE";
  constructor() {
    super("Ollama não está disponível. Abra o aplicativo Ollama e aguarde alguns segundos.");
    this.name = "OllamaOfflineError";
  }
}

export class OllamaTimeoutError extends Error {
  code = "OLLAMA_TIMEOUT";
  constructor() {
    super(
      "O modelo demorou demais para responder. " +
      "Se for a primeira mensagem, o modelo ainda está sendo carregado na memória (pode levar ~15s). " +
      "Tente novamente em alguns instantes."
    );
    this.name = "OllamaTimeoutError";
  }
}

export class OllamaModelNotFoundError extends Error {
  code = "OLLAMA_MODEL_NOT_FOUND";
  constructor(modelName: string) {
    super(
      `Modelo "${modelName}" não encontrado. ` +
      `Execute no terminal: ollama pull ${modelName}`
    );
    this.name = "OllamaModelNotFoundError";
  }
}

export class OllamaEmptyResponseError extends Error {
  code = "OLLAMA_EMPTY_RESPONSE";
  constructor(raw: string) {
    super(
      `O modelo gerou uma resposta inválida ("${raw.slice(0, 20)}"). ` +
      "Isso pode ocorrer quando a memória RAM está esgotada. " +
      "Feche outros aplicativos e tente novamente."
    );
    this.name = "OllamaEmptyResponseError";
  }
}

export function ollamaOfflineResponse() {
  return { error: "Ollama não detectado.", code: "OLLAMA_OFFLINE" };
}

export const SAFETY_DISCLAIMER =
  "Informação educacional — não substitui avaliação veterinária profissional.";
