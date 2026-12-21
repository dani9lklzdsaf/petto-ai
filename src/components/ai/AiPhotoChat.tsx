"use client";

/**
 * AiPhotoChat — chat de análise visual para Especialistas de Saúde.
 *
 * Chama POST /api/ai/chat (stream:false).
 * Comprime imagem antes de enviar (1024px, JPEG 80%).
 * Resposta COMPLETA de uma vez. Sem streaming.
 * Usa ChatWindow como camada de UI.
 */

import { useCallback, useEffect, useState } from "react";
import { buildRichPetContext, buildApiContext } from "@/lib/pet-context";
import { SAFETY_DISCLAIMER } from "@/lib/ollama";
import ChatWindow from "./ChatWindow";

/* ── Tipos ──────────────────────────────────────────────────────── */
interface Pet {
  id: string; name: string; species: string; breed: string;
  birthDate?: string; weight?: string; allergies?: string;
  conditions?: string; medications?: string;
}

export interface AiAnalysisRecord {
  id: string; petId: string; specialist: string; date: string;
  imageDataUrl?: string; question: string;
  findings: string[]; assessment: string;
  recommendations: string[]; nextSteps: string; rawContent: string;
}

interface AiPhotoChatProps {
  petId: string;
  specialist: string;
  title: string;
  welcomeMessage?: string;
  placeholder?: string;
  apiEndpoint?: string;    // "/api/ai/chat" ou "/api/ai/vision-labs"
  toolId?: string;         // para vision-labs
  accentColor?: string;
  icon?: string;
  onAnalysisSaved?: (record: AiAnalysisRecord) => void;
  pet?: Pet;
}

/* ── Helpers ────────────────────────────────────────────────────── */
function buildContext(pet?: Pet): Record<string, string> | null {
  if (!pet) return null;
  const rich = buildRichPetContext(pet.id);
  if (rich) return buildApiContext(rich);
  // fallback
  return {
    petId:  pet.id, name: pet.name, species: pet.species, breed: pet.breed,
    weight: pet.weight ?? "", allergies: pet.allergies ?? "",
    conditions: pet.conditions ?? "", medications: pet.medications ?? "",
  };
}

function saveAnalysis(record: AiAnalysisRecord) {
  if (typeof window === "undefined") return;
  try {
    const key      = `petto_ai_analyses_${record.petId}`;
    const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as AiAnalysisRecord[];
    existing.unshift(record);
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 100)));

    const events = JSON.parse(localStorage.getItem("petto_events") ?? "[]") as object[];
    events.unshift({
      id: record.id, petId: record.petId,
      type: "EXAM", title: `Análise IA: ${record.specialist}`,
      date: record.date.split("T")[0],
      vetName: "IA Petto", clinicName: "Petto Vision Labs",
      description: record.assessment || record.rawContent.slice(0, 200),
      notes: record.findings.join("; ").slice(0, 300),
    });
    localStorage.setItem("petto_events", JSON.stringify(events.slice(0, 200)));
  } catch { /* ignore quota */ }
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

/* ── Componente ─────────────────────────────────────────────────── */
export default function AiPhotoChat({
  petId,
  specialist,
  title,
  welcomeMessage,
  placeholder,
  apiEndpoint = "/api/ai/chat",
  toolId,
  accentColor = "var(--brand)",
  icon = "🤖",
  onAnalysisSaved,
  pet,
}: AiPhotoChatProps) {
  const storageKey = `petto_chat_${specialist}_${petId}`;
  const [ollamaOffline, setOllamaOffline] = useState(false);

  /* Warmup ao montar */
  useEffect(() => {
    fetch("/api/ai/health")
      .then(r => { if (r.status === 503) setOllamaOffline(true); })
      .catch(() => {});
  }, []);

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

    if (toolId) {
      // Vision Labs
      form.append("toolId",  toolId);
      form.append("message", message);
    } else {
      // Especialista de Saúde
      form.append("specialty", specialist);
      form.append("message",   message);
    }

    if (imageFile) form.append("image", imageFile);

    const ctx = buildContext(pet);
    if (ctx) form.append("petContext", JSON.stringify(ctx));
    form.append("history", JSON.stringify(history.slice(-6)));

    const res = await fetch(apiEndpoint, { method: "POST", body: form });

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

    // Salva análise no histórico
    if (petId && data.content) {
      const record: AiAnalysisRecord = {
        id:              uid(),
        petId,
        specialist:      toolId ?? specialist,
        date:            new Date().toISOString(),
        question:        message,
        rawContent:      data.content,
        assessment:      data.content.slice(0, 400),
        findings:        [],
        recommendations: [],
        nextSteps:       "",
      };
      saveAnalysis(record);
      onAnalysisSaved?.(record);
    }

    return data.content;
  }, [specialist, toolId, apiEndpoint, pet, petId, onAnalysisSaved]);

  const handleRetry = useCallback(() => {
    setOllamaOffline(false);
    fetch("/api/ai/health").catch(() => {});
  }, []);

  return (
    <ChatWindow
      storageKey={storageKey}
      title={title}
      emoji={icon}
      accentColor={accentColor}
      welcomeMessage={
        welcomeMessage ||
        `Olá! Sou o especialista em **${title}** do Petto.\n\nEnvie uma foto ou descreva o que está observando${pet?.name ? ` em ${pet.name}` : ""}.`
      }
      placeholder={placeholder || `Pergunte sobre ${title}…`}
      allowImages={true}
      disclaimer={SAFETY_DISCLAIMER}
      onSend={handleSend}
      onRetry={handleRetry}
      ollamaOffline={ollamaOffline}
    />
  );
}
