"use client";

/**
 * AIChatPanel — painel colapsável de chat para os Especialistas de Saúde.
 *
 * Chama POST /api/ai/chat (stream:false).
 * Resposta COMPLETA de uma vez. Sem SSE, sem streaming letra a letra.
 * Faz warmup via GET /api/ai/health ao montar (modelo fica aquecido).
 * Usa ChatWindow como camada de UI.
 */

import { useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { SpecialtyId } from "@/lib/ai/assistant-prompts";
import { SPECIALISTS } from "@/lib/ai/assistant-config";
import { buildRichPetContext, buildApiContext } from "@/lib/pet-context";
import { SAFETY_DISCLAIMER } from "@/lib/ollama";
import ChatWindow from "./ChatWindow";

interface AIChatPanelProps {
  specialty: SpecialtyId;
  /** petId para carregar contexto automaticamente do localStorage */
  petId?: string;
  /** Contexto legado (compatibilidade com código anterior) */
  pet?: Record<string, string | undefined>;
  storageKey?: string;
  defaultExpanded?: boolean;
}

export default function AIChatPanel({
  specialty,
  petId,
  pet: petLegacy,
  storageKey,
  defaultExpanded = false,
}: AIChatPanelProps) {
  const specialist    = SPECIALISTS[specialty];
  const color         = specialist?.color ?? "#0D9488";
  const resolvedPetId = petId ?? petLegacy?.petId ?? "default";
  const chatKey       = storageKey ?? `petto_ai_${specialty}_${resolvedPetId}`;

  const [expanded,      setExpanded]      = useState(defaultExpanded);
  const [ollamaOffline, setOllamaOffline] = useState(false);

  /* ── Warmup ao montar (mantém modelo aquecido) ───────────────── */
  useEffect(() => {
    fetch("/api/ai/health")
      .then(r => { if (r.status === 503) setOllamaOffline(true); })
      .catch(() => { /* silencioso — não bloqueia UI */ });
  }, []);

  /* ── Monta contexto enxuto do pet ────────────────────────────── */
  const buildContext = useCallback((): Record<string, string> | null => {
    if (resolvedPetId && resolvedPetId !== "default") {
      const rich = buildRichPetContext(resolvedPetId);
      if (rich) return buildApiContext(rich);
    }
    if (petLegacy?.name) {
      const r: Record<string, string> = {};
      for (const [k, v] of Object.entries(petLegacy)) {
        if (typeof v === "string" && v) r[k] = v;
      }
      return r;
    }
    return null;
  }, [resolvedPetId, petLegacy]);

  /* ── onSend: chama /api/ai/chat e retorna texto completo ─────── */
  const handleSend = useCallback(async ({
    message,
    imageFile,
    history,
  }: {
    message:   string;
    imageFile: File | null;
    history:   { role: "user" | "assistant"; content: string }[];
  }): Promise<string> => {
    const form = new FormData();
    form.append("specialty", specialty);
    form.append("message",   message);
    if (imageFile) form.append("image", imageFile);

    const ctx = buildContext();
    if (ctx) form.append("petContext", JSON.stringify(ctx));
    form.append("history", JSON.stringify(history));

    const res = await fetch("/api/ai/chat", { method: "POST", body: form });

    if (res.status === 503) {
      setOllamaOffline(true);
      const j = await res.json().catch(() => ({})) as { error?: string };
      throw new Error(j.error ?? "Ollama não detectado.");
    }

    if (!res.ok) {
      const j = await res.json().catch(() => ({})) as { error?: string };
      throw new Error(j.error ?? "Erro ao processar a mensagem.");
    }

    const data = await res.json() as { content?: string };
    if (!data.content) throw new Error("Resposta vazia do assistente.");
    return data.content;
  }, [specialty, buildContext]);

  /* ── Retry (warmup + limpa estado offline) ───────────────────── */
  const handleRetry = useCallback(() => {
    setOllamaOffline(false);
    fetch("/api/ai/health").catch(() => {});
  }, []);

  const petName = petLegacy?.name
    ?? (resolvedPetId !== "default" ? buildRichPetContext(resolvedPetId)?.name : undefined)
    ?? "";

  return (
    <div className="liquid-glass rounded-2xl overflow-hidden">
      {/* Cabeçalho colapsável */}
      <button
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
        style={{ background: "transparent", border: "none", cursor: "pointer" }}
        onClick={() => setExpanded(v => !v)}
      >
        <span style={{ fontSize: 20 }}>{specialist?.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-body text-sm font-semibold" style={{ color: "var(--txt-primary)" }}>
              {specialist?.label}
            </span>
            <span
              className="rounded-full px-2 py-0.5 font-body text-[9px] uppercase tracking-wide"
              style={{ background: `${color}25`, color }}
            >
              IA
            </span>
            {petName && (
              <span
                className="rounded-full px-2 py-0.5 font-body text-[9px]"
                style={{ background: "rgba(255,255,255,0.07)", color: "var(--txt-muted)" }}
              >
                {petName}
              </span>
            )}
          </div>
          <p className="font-body text-xs mt-0.5 truncate" style={{ color: "var(--txt-muted)" }}>
            {specialist?.description}
          </p>
        </div>
        <span style={{ color: "var(--txt-muted)" }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {expanded && (
        <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", minHeight: 320 }}>
          <ChatWindow
            storageKey={chatKey}
            title={specialist?.label ?? specialty}
            emoji={specialist?.emoji ?? "🤖"}
            accentColor={color}
            welcomeMessage={
              petName
                ? `Olá! Sou o especialista em **${specialist?.label}** do Petto. Faça uma pergunta sobre ${petName}.`
                : `Olá! Sou o especialista em **${specialist?.label}** do Petto. Como posso ajudar?`
            }
            placeholder={
              petName
                ? `Pergunte sobre ${petName}…`
                : `Pergunte sobre ${specialist?.shortLabel?.toLowerCase()}…`
            }
            allowImages={specialist?.supportsImage ?? false}
            disclaimer={SAFETY_DISCLAIMER}
            onSend={handleSend}
            onRetry={handleRetry}
            ollamaOffline={ollamaOffline}
          />
        </div>
      )}
    </div>
  );
}
