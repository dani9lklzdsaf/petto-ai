"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import { VISION_TOOLS, VISION_TOOL_LIST, type VisionToolId } from "@/lib/ai/vision-labs-config";
import { buildRichPetContext, buildApiContext, type StoredPet } from "@/lib/pet-context";
import { SAFETY_DISCLAIMER } from "@/lib/ollama";
import ChatWindow from "@/components/ai/ChatWindow";
import {
  Info, AlertTriangle, ChevronLeft, FlaskConical, Trash2,
} from "lucide-react";

/* ── Helpers ────────────────────────────────────────────────────── */
function loadPets(): StoredPet[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("petto_pets") || "[]") as StoredPet[]; }
  catch { return []; }
}

function speciesEmoji(s?: string) {
  if (s === "CAT")    return "🐱";
  if (s === "RABBIT") return "🐰";
  if (s === "BIRD")   return "🐦";
  return "🐶";
}

/* ── Seletor de pet ─────────────────────────────────────────────── */
function PetSelector({
  pets, selected, onChange,
}: { pets: StoredPet[]; selected: string | null; onChange: (id: string | null) => void }) {
  if (pets.length === 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      <span style={{ color: "var(--txt-muted)", fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        Pet:
      </span>
      {pets.map(p => (
        <button
          key={p.id}
          onClick={() => onChange(selected === p.id ? null : p.id)}
          style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "4px 10px", borderRadius: 20,
            border: selected === p.id ? "2px solid var(--brand)" : "1px solid var(--border)",
            background: selected === p.id ? "var(--brand-light)" : "var(--bg-hover)",
            color: selected === p.id ? "var(--brand)" : "var(--txt-secondary)",
            cursor: "pointer", fontSize: "0.78rem", fontWeight: selected === p.id ? 600 : 400,
          }}
        >
          <span>{speciesEmoji(p.species)}</span>{p.name}
        </button>
      ))}
      {selected && (
        <span style={{ color: "var(--txt-muted)", fontSize: "0.65rem" }}>✓ prontuário incluído</span>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CHAT VIEW — tela cheia por ferramenta
   Usa ChatWindow unificado (sem streaming, resposta de uma vez)
══════════════════════════════════════════════════════════════════ */
function VisionChat({
  toolId, selectedPetId, onClose,
}: {
  toolId: VisionToolId;
  selectedPetId: string | null;
  onClose: () => void;
}) {
  const tool = VISION_TOOLS[toolId];

  const [activePet,    setActivePet]    = useState<string | null>(selectedPetId);
  const [pets,         setPets]         = useState<StoredPet[]>([]);
  const [showInfo,     setShowInfo]     = useState(false);
  const [ollamaOffline,setOllamaOffline]= useState(false);

  useEffect(() => { setPets(loadPets()); }, []);
  useEffect(() => { setActivePet(selectedPetId); }, [selectedPetId]);

  /* Warmup ao abrir o chat */
  useEffect(() => {
    fetch("/api/ai/health")
      .then(r => { if (r.status === 503) setOllamaOffline(true); })
      .catch(() => {});
  }, []);

  /* Contexto enxuto do pet */
  const getPetContext = useCallback((): Record<string, string> | null => {
    if (!activePet) return null;
    const rich = buildRichPetContext(activePet);
    if (rich) return buildApiContext(rich);
    return null;
  }, [activePet]);

  /* onSend: chama /api/ai/vision-labs e retorna texto completo */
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
    form.append("toolId",  toolId);
    form.append("message", message);
    if (imageFile) form.append("image", imageFile);

    const ctx = getPetContext();
    if (ctx) form.append("petContext", JSON.stringify(ctx));
    form.append("history", JSON.stringify(history.slice(-4)));

    const res = await fetch("/api/ai/vision-labs", { method: "POST", body: form });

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

    // Salva no histórico do pet
    if (activePet) {
      const id  = `${Date.now()}-vl`;
      const key = `petto_ai_analyses_${activePet}`;
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as object[];
      existing.unshift({
        id, petId: activePet, specialist: tool.shortLabel,
        date: new Date().toISOString(), question: message,
        rawContent: data.content, assessment: data.content.slice(0, 400),
        findings: [], recommendations: [], nextSteps: "",
      });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 100)));

      const events = JSON.parse(localStorage.getItem("petto_events") ?? "[]") as object[];
      events.unshift({
        id, petId: activePet, type: "EXAM",
        title: `Análise Visual IA: ${tool.label}`,
        date: new Date().toISOString().split("T")[0],
        vetName: "IA Petto", clinicName: "Laboratório de Análise Visual",
        description: data.content.slice(0, 300),
        notes: message.slice(0, 100),
      });
      localStorage.setItem("petto_events", JSON.stringify(events.slice(0, 200)));
    }

    return data.content;
  }, [toolId, activePet, getPetContext, tool]);

  const handleRetry = useCallback(() => {
    setOllamaOffline(false);
    fetch("/api/ai/health").catch(() => {});
  }, []);

  const storageKey = `petto_vlab_${toolId}`;
  const petName    = activePet ? pets.find(p => p.id === activePet)?.name ?? null : null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", flexDirection: "column", background: "var(--bg-page)" }}>

      {/* Cabeçalho */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
        borderBottom: "1px solid var(--border)",
        background: "var(--glass-bg)", backdropFilter: "var(--glass-blur)",
        WebkitBackdropFilter: "var(--glass-blur)", flexShrink: 0,
      }}>
        <button
          onClick={onClose}
          style={{ width: 32, height: 32, borderRadius: "var(--radius-pill)", border: "1px solid var(--border)", background: "var(--bg-hover)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <ChevronLeft size={16} style={{ color: "var(--txt-secondary)" }} />
        </button>
        <div style={{ width: 32, height: 32, borderRadius: "var(--radius-sm)", background: tool.colorBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>
          {tool.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: "var(--txt-primary)", fontSize: "0.88rem", fontWeight: 600, lineHeight: 1.2 }}>{tool.label}</div>
          <div style={{ color: "var(--txt-muted)", fontSize: "0.7rem" }}>
            {petName ? `${petName} · ` : ""}{tool.subtitle}
          </div>
        </div>
        <button onClick={() => setShowInfo(v => !v)} style={{ width: 30, height: 30, borderRadius: "var(--radius-pill)", border: "none", background: showInfo ? "var(--brand-light)" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Info size={14} style={{ color: showInfo ? "var(--brand)" : "var(--txt-muted)" }} />
        </button>
        <button
          onClick={() => { if (typeof window !== "undefined") localStorage.removeItem(storageKey); window.location.reload(); }}
          style={{ width: 30, height: 30, borderRadius: "var(--radius-pill)", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <Trash2 size={13} style={{ color: "var(--txt-muted)" }} />
        </button>
      </div>

      {/* Painel de info */}
      {showInfo && (
        <div style={{ padding: "10px 16px", background: "var(--brand-light)", borderBottom: "1px solid var(--border)" }}>
          <p style={{ color: "var(--brand)", fontSize: "0.78rem", lineHeight: 1.5, margin: 0 }}>{tool.description}</p>
          <p style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", margin: "4px 0 0" }}>
            Informação educacional — não substitui avaliação veterinária.
          </p>
        </div>
      )}

      {/* Seletor de pet */}
      <div style={{ padding: "8px 14px", borderBottom: "1px solid var(--border)", background: "var(--bg-hover)" }}>
        {pets.length > 0
          ? <PetSelector pets={pets} selected={activePet} onChange={setActivePet} />
          : <p style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: 0 }}>
              Nenhum pet cadastrado. Acesse <strong>Meus Pets</strong> para adicionar.
            </p>
        }
      </div>

      {/* ChatWindow */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", padding: "12px 16px" }}>
        <ChatWindow
          storageKey={storageKey}
          title={tool.label}
          emoji={tool.icon}
          accentColor={tool.colorAccent}
          welcomeMessage={tool.welcomeMessage}
          placeholder={
            activePet
              ? `Pergunte ao ${tool.shortLabel} sobre ${petName}…`
              : `Pergunte ao ${tool.shortLabel}…`
          }
          allowImages={tool.supportsImage}
          disclaimer={SAFETY_DISCLAIMER}
          onSend={handleSend}
          onRetry={handleRetry}
          ollamaOffline={ollamaOffline}
        />
      </div>
    </div>
  );
}

/* ── Card da ferramenta ──────────────────────────────────────────── */
function ToolCard({ tool, onClick }: { tool: typeof VISION_TOOL_LIST[number]; onClick: () => void }) {
  return (
    <button onClick={onClick} className="vlab-card" style={{ textAlign: "left", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div className="vlab-icon-wrap" style={{ background: tool.colorBg }}>{tool.icon}</div>
        <ChevronLeft size={14} style={{ color: "var(--txt-muted)", transform: "rotate(180deg)" }} />
      </div>
      <div>
        <div style={{ color: "var(--txt-primary)", fontSize: "0.875rem", fontWeight: 600, marginBottom: 3 }}>{tool.label}</div>
        <div style={{ color: "var(--txt-muted)", fontSize: "0.72rem", marginBottom: 4, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>{tool.subtitle}</div>
        <div style={{ color: "var(--txt-secondary)", fontSize: "0.78rem", lineHeight: 1.5 }}>{tool.description}</div>
      </div>
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   PÁGINA PRINCIPAL
══════════════════════════════════════════════════════════════════ */
export default function VisionLabsPage() {
  const [openTool,      setOpenTool]      = useState<VisionToolId | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [pets,          setPets]          = useState<StoredPet[]>([]);
  const scrollPos = useRef(0);

  useEffect(() => {
    const loaded = loadPets();
    setPets(loaded);
    if (loaded.length > 0) setSelectedPetId(loaded[0].id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpen = (id: VisionToolId) => {
    scrollPos.current = window.scrollY;
    setOpenTool(id);
  };

  const handleClose = () => {
    setOpenTool(null);
    requestAnimationFrame(() => window.scrollTo({ top: scrollPos.current, behavior: "instant" }));
  };

  return (
    <>
      <PettoPageLayout>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px" }}>

          {/* Cabeçalho */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 36, height: 36, borderRadius: "var(--radius-sm)", background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FlaskConical size={18} style={{ color: "#fff" }} />
              </div>
              <h1 style={{ color: "var(--txt-primary)", fontSize: "clamp(1.6rem,4vw,2rem)", fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0 }}>
                Laboratório de Análise Visual
              </h1>
            </div>
            <p style={{ color: "var(--txt-secondary)", fontSize: "0.875rem", lineHeight: 1.6, maxWidth: 560 }}>
              Ferramentas de triagem visual com IA. Envie imagens para análise educacional.
              Apoiam — mas nunca substituem — a avaliação veterinária profissional.
            </p>
          </div>

          {/* Seletor de pet */}
          {pets.length > 0 && (
            <div style={{ padding: "12px 16px", borderRadius: "var(--radius-md)", background: "var(--glass-bg)", border: "1px solid var(--border)", backdropFilter: "var(--glass-blur)", marginBottom: 20, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <PetSelector pets={pets} selected={selectedPetId} onChange={setSelectedPetId} />
              {selectedPetId && (
                <span style={{ color: "var(--txt-muted)", fontSize: "0.72rem" }}>
                  O prontuário de {pets.find(p => p.id === selectedPetId)?.name} será incluído nas análises.
                </span>
              )}
            </div>
          )}

          {/* Aviso educacional */}
          <div style={{ padding: "12px 16px", borderRadius: "var(--radius-md)", background: "var(--warn-bg)", border: "1px solid color-mix(in srgb, var(--warn) 20%, transparent)", display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 28 }}>
            <AlertTriangle size={15} style={{ color: "var(--warn)", flexShrink: 0, marginTop: 1 }} />
            <p style={{ color: "var(--txt-primary)", fontSize: "0.78rem", lineHeight: 1.5, margin: 0 }}>
              O Laboratório de Análise Visual oferece <strong>suporte educacional e de triagem</strong>. Os resultados são informativos e não constituem diagnóstico veterinário. Consulte sempre um médico-veterinário habilitado.
            </p>
          </div>

          {/* Grade de ferramentas */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
            {VISION_TOOL_LIST.map(tool => (
              <ToolCard key={tool.id} tool={tool} onClick={() => handleOpen(tool.id)} />
            ))}
          </div>

          {/* Rodapé */}
          <div style={{ marginTop: 40, padding: "16px 20px", borderRadius: "var(--radius-md)", background: "var(--glass-bg)", backdropFilter: "var(--glass-blur)", border: "1px solid var(--border)", display: "flex", gap: 10 }}>
            <FlaskConical size={15} style={{ color: "var(--brand)", flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ color: "var(--txt-primary)", fontSize: "0.82rem", fontWeight: 500, marginBottom: 2 }}>Configuração da IA</div>
              <p style={{ color: "var(--txt-secondary)", fontSize: "0.75rem", lineHeight: 1.5, margin: 0 }}>
                Usa <strong>Ollama</strong> localmente — sem custo e sem chave de API.
                Modelos:{" "}
                <code style={{ background: "var(--bg-hover)", padding: "1px 5px", borderRadius: 4 }}>moondream:latest</code> (visão) e{" "}
                <code style={{ background: "var(--bg-hover)", padding: "1px 5px", borderRadius: 4 }}>qwen2.5:3b</code> (texto).
              </p>
            </div>
          </div>
        </div>
      </PettoPageLayout>

      {openTool && (
        <VisionChat toolId={openTool} selectedPetId={selectedPetId} onClose={handleClose} />
      )}
    </>
  );
}
