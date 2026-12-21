/**
 * POST /api/ai/chat
 *
 * Rota unificada para todos os 13 especialistas de Saúde.
 * - stream:false (resposta completa de uma vez)
 * - Prompt completo do especialista (não truncado)
 * - Contexto do pet inserido no system prompt
 * - Validação de resposta inválida (!, !!!, vazio)
 * - Nunca retorna resposta vazia ou com apenas pontuação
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
import { ASSISTANT_PROMPTS } from "@/lib/ai/assistant-prompts";
import { isSpecialistId } from "@/lib/ai/assistant-config";
import type { OllamaMessage } from "@/lib/ollama";

const MAX_HISTORY    = 4;    // 2 trocas = 4 mensagens (menos tokens, mais rápido)
const MAX_MSG_LEN    = 1_500;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_CTX_CHARS  = 600;

type HistMsg = { role: "user" | "assistant"; content: string };

/* ── Contexto enxuto do pet (máx 600 chars) ─────────────────────── */
function buildPetCtx(raw: Record<string, string>): string {
  if (!raw?.name) return "";

  const id = [
    `Nome: ${raw.name}`,
    raw.species ? `Espécie: ${raw.species}` : "",
    raw.breed   ? `Raça: ${raw.breed}`    : "",
    raw.age     ? `Idade: ${raw.age}`     : "",
    raw.weight  ? `Peso: ${raw.weight}kg` : "",
    raw.sex     ? `Sexo: ${raw.sex}`      : "",
  ].filter(Boolean).join(" | ");

  const med = [
    raw.allergies         && raw.allergies         !== "nenhuma registrada" ? `Alergias: ${raw.allergies}` : "",
    raw.conditions        && raw.conditions        !== "nenhuma registrada" ? `Condições: ${raw.conditions}` : "",
    raw.chronicConditions && raw.chronicConditions !== "nenhuma registrada" ? `Crônico: ${raw.chronicConditions}` : "",
    raw.activeMedications && raw.activeMedications !== "nenhum"             ? `Medicamentos: ${raw.activeMedications}` : "",
    raw.dietType          ? `Dieta: ${raw.dietType}` : "",
  ].filter(Boolean).join(" | ");

  const block = `\n\nDADOS DO ANIMAL:\n${id}${med ? "\n" + med : ""}`;
  return block.length > MAX_CTX_CHARS ? block.slice(0, MAX_CTX_CHARS) + "…" : block;
}

/* ── Instrução de resposta compacta (anexada ao final do system) ── */
const RESPONSE_RULES = `

INSTRUÇÕES DE RESPOSTA:
- Responda SEMPRE em português brasileiro.
- Responda diretamente à pergunta do tutor.
- Use tópicos e marcadores para organizar.
- Máximo 300 palavras.
- NUNCA responda com apenas pontuação, símbolos ou exclamações.
- Se for pergunta sobre alimento tóxico: informe o risco claramente, o que fazer e oriente buscar veterinário se houve ingestão.
- Destaque em **negrito** situações de emergência.`;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const specialty  = form.get("specialty");
    const message    = form.get("message");
    const imageFile  = form.get("image");
    const petCtxStr  = form.get("petContext");
    const historyStr = form.get("history");

    // Valida especialidade
    if (typeof specialty !== "string" || !isSpecialistId(specialty)) {
      return NextResponse.json({ error: "Especialidade inválida." }, { status: 400 });
    }

    const userMessage   = typeof message === "string" ? message.trim() : "";
    const hasValidImage = imageFile instanceof File && imageFile.size > 0;

    if (!userMessage && !hasValidImage) {
      return NextResponse.json({ error: "Envie uma mensagem ou imagem." }, { status: 400 });
    }
    if (userMessage.length > MAX_MSG_LEN) {
      return NextResponse.json({ error: "Mensagem muito longa (máx 1500 caracteres)." }, { status: 400 });
    }
    if (hasValidImage && imageFile.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: "Imagem excede 10 MB." }, { status: 413 });
    }

    // Contexto enxuto do pet
    let petCtx = "";
    if (typeof petCtxStr === "string") {
      try {
        petCtx = buildPetCtx(JSON.parse(petCtxStr) as Record<string, string>);
      } catch { /* JSON malformado — ignora */ }
    }

    // System prompt completo do especialista + contexto + regras de resposta
    const promptCfg   = ASSISTANT_PROMPTS[specialty];
    const systemPrompt = promptCfg.system + petCtx + RESPONSE_RULES;

    // Histórico (últimas 2 trocas = 4 mensagens)
    let history: HistMsg[] = [];
    if (typeof historyStr === "string") {
      try {
        const parsed = JSON.parse(historyStr);
        if (Array.isArray(parsed)) {
          history = (parsed as HistMsg[])
            .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
            .slice(-MAX_HISTORY);
        }
      } catch { /* ignora */ }
    }

    const messages: OllamaMessage[] = [
      { role: "system", content: systemPrompt },
      ...history,
    ];

    let hasImage = false;
    if (hasValidImage) {
      const b64 = await fileToBase64(imageFile);
      const instruction = promptCfg.imageInstruction ||
        "Descreva o que é visível, possíveis causas, sinais de alerta e próximo passo recomendado.";
      messages.push({
        role: "user",
        content: `${instruction}\n\nPergunta: ${userMessage || "Analise esta imagem."}`,
        images: [b64],
      });
      hasImage = true;
    } else {
      messages.push({ role: "user", content: userMessage });
    }

    const result = await ollamaChat(messages, hasImage);

    return NextResponse.json({
      content:    result.content,
      disclaimer: SAFETY_DISCLAIMER,
      specialty,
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
    console.error("[/api/ai/chat]", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro inesperado.", code: "AI_ERROR" },
      { status: 500 }
    );
  }
}
