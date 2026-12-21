/**
 * POST /api/ai/vision-labs
 *
 * Rota para as 10 ferramentas do Laboratório de Análise Visual.
 * - Usa moondream para imagens, qwen2.5:3b para texto puro
 * - Validação de resposta inválida
 * - Nunca retorna vazio ou `!!!`
 */
import { NextRequest, NextResponse } from "next/server";
import {
  ollamaChat,
  fileToBase64,
  OllamaOfflineError,
  OllamaTimeoutError,
  OllamaModelNotFoundError,
  OllamaEmptyResponseError,
  SAFETY_DISCLAIMER,
} from "@/lib/ollama";
import { VISION_TOOLS, type VisionToolId } from "@/lib/ai/vision-labs-config";
import { validateImage, validateFile, ACCEPTED_IMAGE_TYPES } from "@/lib/ai/safety";
import type { OllamaMessage } from "@/lib/ollama";

const MAX_HISTORY   = 4;
const MAX_CTX_CHARS = 400;

type HistMsg = { role: "user" | "assistant"; content: string };

function buildPetCtxLine(raw: Record<string, string>): string {
  if (!raw?.name) return "";
  const parts = [
    raw.name,
    raw.species ? raw.species : "",
    raw.breed   ? raw.breed   : "",
    raw.age     ? raw.age     : "",
    raw.weight  ? `${raw.weight}kg` : "",
  ].filter(Boolean).join(", ");

  const extras: string[] = [];
  if (raw.allergies  && raw.allergies  !== "nenhuma registrada") extras.push(`alergias: ${raw.allergies}`);
  if (raw.conditions && raw.conditions !== "nenhuma registrada") extras.push(`condições: ${raw.conditions}`);

  const line = `Animal: ${parts}${extras.length ? " | " + extras.join(" | ") : ""}`;
  return line.length > MAX_CTX_CHARS ? line.slice(0, MAX_CTX_CHARS) + "…" : line;
}

const RESPONSE_RULES =
  "\n\nREGRAS: Responda em português. Nunca responda com apenas pontuação ou símbolos. " +
  "Seja direto e use tópicos. Máximo 250 palavras.";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const toolId     = form.get("toolId")     as string | null;
    const message    = form.get("message")    as string | null;
    const imageFile  = form.get("image")      as File   | null;
    const historyStr = form.get("history")    as string | null;
    const ctxStr     = form.get("petContext") as string | null;

    if (!toolId || !(toolId in VISION_TOOLS)) {
      return NextResponse.json({ error: "toolId inválido." }, { status: 400 });
    }
    if (!message && !imageFile) {
      return NextResponse.json({ error: "Envie mensagem ou imagem." }, { status: 400 });
    }

    const tool = VISION_TOOLS[toolId as VisionToolId];

    if (imageFile) {
      const val = ACCEPTED_IMAGE_TYPES.includes(imageFile.type)
        ? validateImage(imageFile)
        : validateFile(imageFile);
      if (!val.valid) return NextResponse.json({ error: val.error }, { status: 400 });
    }

    // System prompt da ferramenta + contexto do pet + regras
    let systemPrompt = tool.systemPrompt;
    if (ctxStr) {
      try {
        const ctxLine = buildPetCtxLine(JSON.parse(ctxStr) as Record<string, string>);
        if (ctxLine) systemPrompt += `\n\n${ctxLine}`;
      } catch { /* ignora */ }
    }
    systemPrompt += RESPONSE_RULES;

    // Histórico
    let history: HistMsg[] = [];
    if (historyStr) {
      try {
        history = (JSON.parse(historyStr) as HistMsg[])
          .filter(m => m.role === "user" || m.role === "assistant")
          .slice(-MAX_HISTORY);
      } catch { /* ignora */ }
    }

    const messages: OllamaMessage[] = [
      { role: "system", content: systemPrompt },
      ...history,
    ];

    let hasImage = false;
    if (imageFile) {
      const b64 = await fileToBase64(imageFile);
      const instruction =
        "Analise a imagem. Descreva: 1) O que é visível, " +
        "2) Possíveis causas educacionais, 3) Sinais de alerta, " +
        "4) Próximo passo (ex: consultar veterinário).";
      messages.push({
        role: "user",
        content: `${instruction}\n\nPergunta: ${message?.trim() || "Analise esta imagem."}`,
        images: [b64],
      });
      hasImage = true;
    } else {
      messages.push({ role: "user", content: message! });
    }

    const result = await ollamaChat(messages, hasImage);

    return NextResponse.json({
      content:    result.content,
      toolId,
      disclaimer: SAFETY_DISCLAIMER,
    });

  } catch (err) {
    if (err instanceof OllamaOfflineError) {
      return NextResponse.json({ error: err.message, code: "OLLAMA_OFFLINE" }, { status: 503 });
    }
    if (err instanceof OllamaTimeoutError) {
      return NextResponse.json({ error: err.message, code: "OLLAMA_TIMEOUT" }, { status: 504 });
    }
    if (err instanceof OllamaModelNotFoundError) {
      return NextResponse.json({ error: err.message, code: "OLLAMA_MODEL_NOT_FOUND" }, { status: 503 });
    }
    if (err instanceof OllamaEmptyResponseError) {
      return NextResponse.json({ error: err.message, code: "OLLAMA_EMPTY_RESPONSE" }, { status: 503 });
    }
    console.error("[vision-labs]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro inesperado.", code: "AI_ERROR" },
      { status: 500 }
    );
  }
}
