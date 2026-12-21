"use client";

/**
 * ChatWindow — componente único de chat para TODAS as IAs do Petto.
 * Usado por: AIChatPanel (Saúde), VisionChat (Laboratório Visual).
 *
 * Comportamento de resposta: NÃO streaming letra a letra.
 * Mostra skeleton "Analisando..." e renderiza TUDO de uma vez quando chegar.
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Paperclip, X, AlertTriangle, RefreshCw, Info,
} from "lucide-react";

/* ── Tipos ──────────────────────────────────────────────────────── */
export interface ChatMessage {
  id:          string;
  role:        "user" | "assistant";
  content:     string;
  imageDataUrl?: string; // preview da imagem enviada
  ts:          string;
  isError?:    boolean;
}

export interface ChatWindowProps {
  /** Chave única para localStorage (histórico persistido) */
  storageKey: string;
  /** Especialidade ou ferramenta — usada como contexto para o usuário */
  title: string;
  emoji: string;
  accentColor?: string;
  /** Texto exibido na mensagem de boas-vindas */
  welcomeMessage?: string;
  /** Placeholder do campo de texto */
  placeholder?: string;
  /** Permitir anexar imagem */
  allowImages?: boolean;
  /** Exibido abaixo do input */
  disclaimer?: string;
  /** Chamado quando o usuário envia mensagem. Deve retornar o texto da IA. */
  onSend: (params: {
    message: string;
    imageFile: File | null;
    history:   { role: "user" | "assistant"; content: string }[];
  }) => Promise<string>;
  /** Chamado quando Ollama está offline (para fazer warmup) */
  onRetry?: () => void;
  /** Exibir banner de Ollama offline */
  ollamaOffline?: boolean;
}

/* ── Helpers ────────────────────────────────────────────────────── */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function loadHistory(key: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const s = localStorage.getItem(key);
    return s ? (JSON.parse(s) as ChatMessage[]) : [];
  } catch { return []; }
}

function saveHistory(key: string, msgs: ChatMessage[]) {
  if (typeof window === "undefined") return;
  try {
    const trimmed = msgs.slice(-30).map(m => ({
      ...m,
      imageDataUrl: m.imageDataUrl && m.imageDataUrl !== "[img]" && m.imageDataUrl.length > 500
        ? "[img]"
        : m.imageDataUrl,
    }));
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch { /* quota */ }
}

/** Renderiza markdown mínimo: negrito, listas, quebras de linha, títulos */
function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => {
        // Título ## ou ###
        if (/^#{1,3}\s/.test(line)) {
          const clean = line.replace(/^#+\s/, "");
          return (
            <span key={i} style={{ display: "block", fontWeight: 700, fontSize: "0.9rem", marginTop: i > 0 ? 10 : 0, marginBottom: 2 }}>
              {renderInline(clean)}
            </span>
          );
        }
        // Bullet — ou *
        if (/^[-*•]\s/.test(line)) {
          const clean = line.replace(/^[-*•]\s/, "");
          return (
            <span key={i} style={{ display: "flex", gap: 6, marginBottom: 3 }}>
              <span style={{ color: "var(--brand)", flexShrink: 0, marginTop: 1 }}>•</span>
              <span>{renderInline(clean)}</span>
            </span>
          );
        }
        // Lista numerada
        if (/^\d+\.\s/.test(line)) {
          const num  = line.match(/^(\d+)\./)?.[1] ?? "•";
          const clean = line.replace(/^\d+\.\s/, "");
          return (
            <span key={i} style={{ display: "flex", gap: 6, marginBottom: 3 }}>
              <span style={{ color: "var(--brand)", flexShrink: 0, minWidth: 16, fontWeight: 600 }}>{num}.</span>
              <span>{renderInline(clean)}</span>
            </span>
          );
        }
        // Linha vazia → espaço
        if (!line.trim()) {
          return <span key={i} style={{ display: "block", height: 6 }} />;
        }
        return (
          <span key={i} style={{ display: "block", marginBottom: 2 }}>
            {renderInline(line)}
          </span>
        );
      })}
    </>
  );
}

function renderInline(text: string): React.ReactNode {
  // **negrito** e *itálico*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

/** Skeleton de 3 bolinhas — mostrado enquanto aguarda resposta completa */
function ThinkingSkeleton({ color, label }: { color: string; label: string }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const hint = elapsed >= 10
    ? "Carregando modelo… pode levar até 20s na primeira vez."
    : elapsed >= 5
    ? "Processando…"
    : "Analisando…";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 14px",
      background: "var(--glass-bg)", border: "1px solid var(--border)",
      borderRadius: 14, maxWidth: "80%",
    }}>
      <span style={{ fontSize: 18 }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {[0, 1, 2].map(i => (
          <span
            key={i}
            style={{
              width: 7, height: 7, borderRadius: "50%",
              background: color,
              display: "inline-block",
              animation: `dot-bounce 1.2s ${i * 0.2}s infinite ease-in-out`,
            }}
          />
        ))}
        <span style={{ marginLeft: 6, color: "var(--txt-muted)", fontSize: "0.78rem" }}>
          {hint}
        </span>
      </div>
    </div>
  );
}

/* ── Compress image before sending ──────────────────────────────── */
async function compressImage(file: File, maxPx = 1024, quality = 0.8): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const { width, height } = img;
      const scale = Math.min(1, maxPx / Math.max(width, height));
      const w = Math.round(width  * scale);
      const h = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      canvas.width  = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        blob => resolve(blob ? new File([blob], file.name, { type: "image/jpeg" }) : file),
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

/* ══════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════ */
export default function ChatWindow({
  storageKey,
  title,
  emoji,
  accentColor = "var(--brand)",
  welcomeMessage,
  placeholder,
  allowImages = false,
  disclaimer,
  onSend,
  onRetry,
  ollamaOffline = false,
}: ChatWindowProps) {
  const [messages,     setMessages]     = useState<ChatMessage[]>(() => loadHistory(storageKey));
  const [input,        setInput]        = useState("");
  const [loading,      setLoading]      = useState(false);
  const [imageFile,    setImageFile]    = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [offline,      setOffline]      = useState(ollamaOffline);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef   = useRef<HTMLInputElement>(null);
  const textRef   = useRef<HTMLTextAreaElement>(null);

  // Scroll automático
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // Persiste histórico
  useEffect(() => { saveHistory(storageKey, messages); }, [messages, storageKey]);

  // Sincroniza prop offline
  useEffect(() => { setOffline(ollamaOffline); }, [ollamaOffline]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const clearImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
  }, []);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text && !imageFile) return;
    if (loading) return;

    // Comprime imagem se necessário
    let fileToSend = imageFile;
    if (imageFile) {
      try { fileToSend = await compressImage(imageFile); } catch { /* usa original */ }
    }

    const userMsg: ChatMessage = {
      id:    uid(),
      role:  "user",
      content: text || "Analise esta imagem.",
      imageDataUrl: imagePreview ?? undefined,
      ts:    new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    clearImage();
    setLoading(true);
    setOffline(false);

    // Histórico das últimas 3 trocas (sem imagens)
    const history = messages
      .filter(m => !m.isError)
      .slice(-6)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const content = await onSend({ message: text, imageFile: fileToSend, history });

      const assistantMsg: ChatMessage = {
        id:      uid(),
        role:    "assistant",
        content,
        ts:      new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Algo deu errado.";
      const isOff = msg.toLowerCase().includes("ollama") ||
                    msg.includes("ECONNREFUSED") ||
                    msg.includes("503");
      if (isOff) setOffline(true);

      setMessages(prev => [...prev, {
        id: uid(), role: "assistant",
        content: msg, ts: new Date().toISOString(), isError: true,
      }]);
    } finally {
      setLoading(false);
      textRef.current?.focus();
    }
  }, [input, imageFile, imagePreview, loading, messages, onSend, clearImage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const clearChat = () => {
    setMessages([]);
    if (typeof window !== "undefined") localStorage.removeItem(storageKey);
  };

  const handleRetry = () => {
    setOffline(false);
    onRetry?.();
    // Remove o último erro para tentar novamente
    setMessages(prev => prev.filter(m => !m.isError));
  };

  const canSend = !loading && (!!input.trim() || !!imageFile);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

      {/* ── Banner Ollama offline ──────────────────────────────── */}
      {offline && (
        <div style={{
          padding: "10px 16px", display: "flex", alignItems: "center", gap: 10,
          background: "rgba(239,68,68,0.08)",
          border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, margin: "0 0 10px",
        }}>
          <AlertTriangle size={15} style={{ color: "#ef4444", flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <p style={{ color: "#ef4444", fontSize: "0.82rem", fontWeight: 600, margin: 0 }}>
              Ollama não detectado
            </p>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", margin: "2px 0 0" }}>
              Abra o aplicativo Ollama e clique em Tentar novamente.
            </p>
          </div>
          <button
            onClick={handleRetry}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "6px 12px", borderRadius: 8, border: "none",
              background: "rgba(239,68,68,0.15)", color: "#ef4444",
              cursor: "pointer", fontSize: "0.78rem", fontWeight: 600, flexShrink: 0,
            }}
          >
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      )}

      {/* ── Mensagens ─────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        style={{
          flex: 1, overflowY: "auto",
          display: "flex", flexDirection: "column", gap: 16,
          padding: "4px 0 8px",
        }}
      >
        {/* Boas-vindas */}
        {messages.length === 0 && !loading && (
          <div style={{
            maxWidth: 520, margin: "16px auto 0",
            padding: "20px 24px",
            background: "var(--glass-bg)", border: "1px solid var(--border)",
            borderRadius: 16, textAlign: "center",
          }}>
            <span style={{ fontSize: 36, display: "block", marginBottom: 10 }}>{emoji}</span>
            <p style={{ color: "var(--txt-secondary)", fontSize: "0.85rem", lineHeight: 1.65, margin: 0 }}>
              {welcomeMessage || `Olá! Sou o assistente de ${title}. Como posso ajudar?`}
            </p>
          </div>
        )}

        {/* Lista de mensagens */}
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              gap: 8, alignItems: "flex-start",
              maxWidth: 760, width: "100%", margin: "0 auto", padding: "0 4px",
            }}
          >
            {/* Avatar IA */}
            {msg.role === "assistant" && (
              <div style={{
                width: 30, height: 30, borderRadius: "var(--radius-sm)",
                background: "var(--brand-light)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, flexShrink: 0, marginTop: 2,
              }}>
                {emoji}
              </div>
            )}

            {/* Bolha */}
            <div
              style={{
                maxWidth: "85%",
                padding: "10px 14px",
                borderRadius: msg.role === "user"
                  ? "16px 16px 4px 16px"
                  : "16px 16px 16px 4px",
                background: msg.role === "user"
                  ? accentColor === "var(--brand)" ? "var(--brand)" : accentColor
                  : msg.isError
                    ? "rgba(239,68,68,0.08)"
                    : "var(--glass-bg)",
                border: msg.role === "user"
                  ? "none"
                  : msg.isError
                    ? "1px solid rgba(239,68,68,0.3)"
                    : "1px solid var(--border)",
                backdropFilter: msg.role !== "user" ? "var(--glass-blur)" : "none",
                WebkitBackdropFilter: msg.role !== "user" ? "var(--glass-blur)" : "none",
              }}
            >
              {/* Preview de imagem */}
              {msg.imageDataUrl && msg.imageDataUrl !== "[img]" && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={msg.imageDataUrl} alt="Enviada"
                  style={{
                    display: "block", borderRadius: 10,
                    maxHeight: 200, width: "100%", objectFit: "cover",
                    marginBottom: 8,
                  }}
                />
              )}
              {msg.imageDataUrl === "[img]" && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 6,
                  marginBottom: 6, fontSize: "0.72rem",
                  color: msg.role === "user" ? "rgba(255,255,255,0.7)" : "var(--txt-muted)",
                }}>
                  <Paperclip size={11} /> Imagem enviada
                </div>
              )}

              {/* Conteúdo */}
              <div style={{
                fontSize: "0.9rem", lineHeight: 1.65,
                color: msg.role === "user"
                  ? "#fff"
                  : msg.isError ? "#f87171" : "var(--txt-primary)",
              }}>
                {msg.role === "assistant" && !msg.isError
                  ? <MarkdownText text={msg.content} />
                  : msg.content}
              </div>

              {/* Timestamp + disclaimer */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "flex-end",
                gap: 6, marginTop: 6,
              }}>
                <span style={{
                  fontSize: "0.63rem",
                  color: msg.role === "user" ? "rgba(255,255,255,0.5)" : "var(--txt-muted)",
                }}>
                  {new Date(msg.ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* Skeleton Analisando... */}
        {loading && (
          <div style={{
            maxWidth: 760, width: "100%", margin: "0 auto",
            display: "flex", justifyContent: "flex-start",
            gap: 8, alignItems: "flex-start", padding: "0 4px",
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: "var(--radius-sm)",
              background: "var(--brand-light)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0, marginTop: 2,
            }}>
              {emoji}
            </div>
            <ThinkingSkeleton color={accentColor === "var(--brand)" ? "#0D9488" : accentColor} label="" />
          </div>
        )}
      </div>

      {/* ── Área de input ──────────────────────────────────────── */}
      <div style={{
        borderTop: "1px solid var(--border)",
        paddingTop: 10, marginTop: 4,
      }}>
        {/* Preview imagem */}
        {imagePreview && (
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            marginBottom: 8, padding: "6px 10px",
            background: "var(--bg-hover)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagePreview} alt="preview" style={{ width: 36, height: 36, borderRadius: 6, objectFit: "cover" }} />
            <span style={{ flex: 1, fontSize: "0.78rem", color: "var(--txt-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {imageFile?.name || "Imagem"}
            </span>
            <button onClick={clearImage} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
              <X size={13} style={{ color: "var(--txt-muted)" }} />
            </button>
          </div>
        )}

        {/* Input row */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          {/* Botão imagem (apenas quando allowImages) */}
          {allowImages && (
            <button
              onClick={() => fileRef.current?.click()}
              style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                border: "1px solid var(--border)", background: "var(--bg-hover)",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Enviar imagem"
            >
              <Paperclip size={15} style={{ color: "var(--txt-muted)" }} />
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
          />

          {/* Textarea */}
          <textarea
            ref={textRef}
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            placeholder={placeholder || `Pergunte sobre ${title}…`}
            style={{
              flex: 1, resize: "none", maxHeight: 110, overflowY: "auto",
              padding: "9px 12px", borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--bg-surface-solid)",
              color: "var(--txt-primary)",
              fontSize: "0.9rem", fontFamily: "'Barlow', sans-serif",
              outline: "none", lineHeight: 1.5,
              opacity: loading ? 0.6 : 1,
            }}
          />

          {/* Limpar */}
          {messages.length > 0 && !loading && (
            <button
              onClick={clearChat}
              style={{
                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                border: "1px solid var(--border)", background: "var(--bg-hover)",
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Limpar conversa"
            >
              <X size={12} style={{ color: "var(--txt-muted)" }} />
            </button>
          )}

          {/* Enviar */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              border: "none",
              background: canSend ? "var(--brand)" : "var(--bg-hover)",
              cursor: canSend ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background 0.15s",
            }}
          >
            <Send size={15} style={{ color: canSend ? "#fff" : "var(--txt-muted)" }} />
          </button>
        </div>

        {/* Disclaimer */}
        {disclaimer && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 7 }}>
            <Info size={10} style={{ color: "var(--txt-muted)", flexShrink: 0 }} />
            <p style={{ color: "var(--txt-muted)", fontSize: "0.65rem", margin: 0, lineHeight: 1.4 }}>
              {disclaimer}
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1);   opacity: 1;   }
        }
      `}</style>
    </div>
  );
}
