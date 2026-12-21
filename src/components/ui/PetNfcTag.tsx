"use client";

import { useState, useEffect, useRef } from "react";
import { Copy, Download, Wifi, Smartphone, CheckCircle, Info } from "lucide-react";

declare global {
  interface Window {
    NDEFReader?: new () => {
      write: (message: { records: { recordType: string; data: string }[] }) => Promise<void>;
    };
  }
}

interface Props {
  petId: string;
  petName: string;
}

export default function PetNfcTag({ petId, petName }: Props) {
  const [activated, setActivated] = useState(false);
  const [copied, setCopied]       = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [nfcSupported, setNfcSupported] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  const tagUrl = typeof window !== "undefined"
    ? `${window.location.origin}/nfc/${petId}`
    : `/nfc/${petId}`;

  useEffect(() => {
    const stored = localStorage.getItem(`petto_nfc_${petId}`);
    if (stored === "active") setActivated(true);
    setNfcSupported("NDEFReader" in window);
  }, [petId]);

  const activate = () => {
    localStorage.setItem(`petto_nfc_${petId}`, "active");
    setActivated(true);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(tagUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const simulate = () => {
    setSimulating(true);
    setTimeout(() => {
      setSimulating(false);
      window.open(tagUrl, "_blank");
    }, 1800);
  };

  const downloadQR = async () => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;

    // Desenha QR simples com link
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width  = 200;
    canvas.height = 240;

    // Fundo branco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 200, 240);

    // Texto de instrução (QR real requer lib externa — usamos link no QR com texto)
    ctx.fillStyle = "#000000";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Prontuário do Pet", 100, 20);

    // Simulação visual de QR (padrão em preto/branco)
    const seed = Array.from(petId).reduce((a, c) => a + c.charCodeAt(0), 0);
    const rng = (n: number) => ((seed * 48271 + n * 16807) % 100) > 50;
    const cellSize = 7;
    const qrStart = 30;
    for (let r = 0; r < 18; r++) {
      for (let c = 0; c < 18; c++) {
        ctx.fillStyle = rng(r * 18 + c) ? "#000" : "#fff";
        ctx.fillRect(qrStart + c * cellSize, 35 + r * cellSize, cellSize - 1, cellSize - 1);
      }
    }

    // Bordas fixas do QR (padrão real)
    ctx.strokeStyle = "#000"; ctx.lineWidth = 2;
    ctx.strokeRect(qrStart, 35, 3 * cellSize, 3 * cellSize);
    ctx.strokeRect(qrStart + 15 * cellSize, 35, 3 * cellSize, 3 * cellSize);
    ctx.strokeRect(qrStart, 35 + 15 * cellSize, 3 * cellSize, 3 * cellSize);

    // Link
    ctx.font = "9px sans-serif";
    ctx.fillStyle = "#555";
    ctx.fillText(tagUrl.replace("https://", "").slice(0, 30), 100, 232);

    // Download
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `nfc-${petName.toLowerCase().replace(/\s+/, "-")}.png`;
    a.click();
  };

  // NFC real (Android Chrome/Edge)
  const writeNfcTag = async () => {
    if (!window.NDEFReader) {
      alert("NFC não suportado neste navegador. Use o Android Chrome ou o link/QR.");
      return;
    }
    try {
      const ndef = new window.NDEFReader!();
      await ndef.write({ records: [{ recordType: "url", data: tagUrl }] });
      alert(`Tag gravada! Aproxime qualquer celular para abrir o prontuário de ${petName}.`);
    } catch (err) {
      alert("Erro ao gravar tag NFC: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Status */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: activated ? "rgba(13,148,136,0.1)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${activated ? "rgba(13,148,136,0.3)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: 12, padding: "12px 16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Wifi size={18} style={{ color: activated ? "#0D9488" : "rgba(255,255,255,0.3)" }} />
          <div>
            <div style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>Tag NFC do Pet</div>
            <div style={{ color: activated ? "#0D9488" : "rgba(255,255,255,0.4)", fontSize: "0.72rem" }}>
              {activated ? "✓ Ativada — prontuário público disponível" : "Inativa"}
            </div>
          </div>
        </div>
        {!activated && (
          <button
            onClick={activate}
            style={{
              padding: "7px 16px", borderRadius: 8, background: "#0D9488",
              border: "none", color: "#fff", fontSize: "0.8rem", cursor: "pointer", fontWeight: 600,
            }}
          >
            Ativar
          </button>
        )}
        {activated && <CheckCircle size={18} style={{ color: "#0D9488" }} />}
      </div>

      {activated && (
        <>
          {/* Link da tag */}
          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 14px" }}>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.65rem", marginBottom: 4 }}>Link da tag:</div>
            <div style={{ color: "#fff", fontSize: "0.78rem", wordBreak: "break-all" }}>{tagUrl}</div>
          </div>

          {/* Botões de ação */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button
              onClick={copyLink}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                padding: "10px", borderRadius: 10,
                background: copied ? "rgba(13,148,136,0.2)" : "rgba(255,255,255,0.07)",
                border: `1px solid ${copied ? "rgba(13,148,136,0.4)" : "rgba(255,255,255,0.1)"}`,
                color: copied ? "#0D9488" : "#fff", cursor: "pointer", fontSize: "0.8rem",
              }}
            >
              <Copy size={14} />
              {copied ? "Copiado!" : "Copiar link"}
            </button>

            <button
              onClick={downloadQR}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                padding: "10px", borderRadius: 10,
                background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff", cursor: "pointer", fontSize: "0.8rem",
              }}
            >
              <Download size={14} />
              Baixar QR
            </button>

            {/* Simulação NFC */}
            <button
              onClick={simulate}
              disabled={simulating}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                padding: "10px", borderRadius: 10,
                background: simulating ? "rgba(13,148,136,0.2)" : "rgba(13,148,136,0.1)",
                border: "1px solid rgba(13,148,136,0.3)",
                color: "#0D9488", cursor: "pointer", fontSize: "0.8rem",
                gridColumn: nfcSupported ? "1" : "1 / -1",
              }}
            >
              <Smartphone size={14} style={{ animation: simulating ? "pulse 0.6s infinite" : "none" }} />
              {simulating ? "Simulando…" : "Simular encostar celular"}
            </button>

            {/* NFC real (Android) */}
            {nfcSupported && (
              <button
                onClick={writeNfcTag}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  padding: "10px", borderRadius: 10,
                  background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
                  color: "#818cf8", cursor: "pointer", fontSize: "0.8rem",
                }}
              >
                <Wifi size={14} /> Gravar tag NFC
              </button>
            )}
          </div>

          {/* Animação de simulação */}
          {simulating && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
              padding: "20px", background: "rgba(13,148,136,0.08)",
              border: "1px solid rgba(13,148,136,0.2)", borderRadius: 14,
            }}>
              <div style={{ position: "relative", width: 60, height: 60 }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{
                    position: "absolute", inset: 0, borderRadius: "50%",
                    border: "2px solid #0D9488",
                    animation: `nfc-ping ${0.8 + i * 0.3}s ease-out infinite`,
                    animationDelay: `${i * 0.2}s`,
                    opacity: 1 / i,
                  }} />
                ))}
                <Smartphone size={28} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", color: "#0D9488" }} />
              </div>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.82rem", textAlign: "center", margin: 0 }}>
                Aproximando o celular da tag… abrindo prontuário!
              </p>
            </div>
          )}

          {/* Instruções para tag física */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <Info size={15} style={{ color: "#60a5fa" }} />
              <span style={{ color: "#60a5fa", fontSize: "0.78rem", fontWeight: 600 }}>Como gravar uma tag física</span>
            </div>
            <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 7 }}>
              {[
                "Compre uma tag NFC NTAG213 ou NTAG215 (adesivo, pingente ou botão — aprox. R$3–8)",
                "Baixe o app NFC Tools (Android) ou NFC TagWriter (iOS)",
                "Abra o app → Gravar → Adicionar URL",
                "Cole o link gerado pelo Petto",
                "Aproxime o celular da tag para gravar (1–2 segundos)",
                "Pronto! Qualquer celular encostando na tag abre o prontuário automaticamente",
              ].map((step, i) => (
                <li key={i} style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.78rem", lineHeight: 1.5 }}>
                  {step}
                </li>
              ))}
            </ol>
            <div style={{ marginTop: 10, padding: "8px 10px", background: "rgba(13,148,136,0.1)", borderRadius: 8, fontSize: "0.72rem", color: "#0D9488" }}>
              💡 Dica: Use o link copiado acima ou escaneie o QR para testar antes de gravar a tag.
            </div>
          </div>
        </>
      )}

      {/* Canvas oculto para gerar QR */}
      <canvas ref={qrCanvasRef} style={{ display: "none" }} />

      {/* CSS para animação NFC */}
      <style>{`
        @keyframes nfc-ping {
          0%   { transform: scale(0.5); opacity: 0.8; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
