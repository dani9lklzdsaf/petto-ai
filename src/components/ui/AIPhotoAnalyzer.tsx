"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, Camera, X, Loader2, AlertTriangle, CheckCircle, Info } from "lucide-react";

export type AnalysisType = "food" | "digestive" | "oral" | "skin_coat" | "general";

export interface AIAnalysisResult {
  type: AnalysisType;
  petName?: string;
  observations: string[];
  possibleConcerns: string[];
  confidence: number;
  riskLevel: "none" | "low" | "medium" | "high" | "urgent";
  summary: string;
  recommendation: string;
  disclaimer: string;
  identifiedItems?: string[];   // for food analysis
  allergenWarnings?: string[];  // for food analysis
}

interface Props {
  petId?: string;
  petName?: string;
  analysisType: AnalysisType;
  title: string;
  description: string;
  onResult?: (result: AIAnalysisResult) => void;
}

const RISK_CONFIG = {
  none:   { label: "No Concerns",     color: "#34d399", bg: "rgba(52,211,153,0.1)",  icon: CheckCircle },
  low:    { label: "Low Risk",        color: "#34d399", bg: "rgba(52,211,153,0.1)",  icon: CheckCircle },
  medium: { label: "Needs Attention", color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  icon: AlertTriangle },
  high:   { label: "Veterinary Follow-Up", color: "#fb923c", bg: "rgba(251,146,60,0.1)", icon: AlertTriangle },
  urgent: { label: "Seek Veterinary Care", color: "#f87171", bg: "rgba(248,113,113,0.1)", icon: AlertTriangle },
};

export default function AIPhotoAnalyzer({
  petId, petName, analysisType, title, description, onResult,
}: Props) {
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadFile = (file: File) => {
    if (file.size > 10 * 1024 * 1024) { setError("File too large. Maximum 10MB."); return; }
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Unsupported format. Use JPG, PNG or WEBP."); return;
    }
    const reader = new FileReader();
    reader.onload = (e) => { setImage(e.target?.result as string); setImageFile(file); setResult(null); setError(null); };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setError("Camera access denied or unavailable. Please upload an image instead.");
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
        loadFile(file);
      }
    }, "image/jpeg", 0.9);
    stopCamera();
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const analyze = async () => {
    if (!image || !imageFile) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("analysisType", analysisType);
      if (petId) formData.append("petId", petId);

      const res = await fetch("/api/ai/analyze-pet-image", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        // AI not configured — show placeholder result rather than crashing
        if (res.status === 503 || data?.code === "AI_NOT_CONFIGURED") {
          const placeholder: AIAnalysisResult = {
            type: analysisType,
            petName,
            observations: ["AI analysis is not configured yet."],
            possibleConcerns: [],
            confidence: 0,
            riskLevel: "none",
            summary: "AI analysis requires configuration. The upload and UI are working correctly.",
            recommendation: "Configure AI_API_KEY in your environment to enable analysis.",
            disclaimer: "This is an educational tool. It does not replace veterinary care.",
          };
          setResult(placeholder);
          onResult?.(placeholder);
          return;
        }
        throw new Error(data?.error ?? "Analysis failed");
      }

      const data = await res.json() as AIAnalysisResult;
      setResult(data);
      onResult?.(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => { setImage(null); setImageFile(null); setResult(null); setError(null); };

  if (result) {
    const riskCfg = RISK_CONFIG[result.riskLevel];
    const RiskIcon = riskCfg.icon;

    return (
      <div className="space-y-3">
        {/* Risk banner */}
        <div className="liquid-glass rounded-2xl p-4 flex items-start gap-3" style={{ borderLeft: `3px solid ${riskCfg.color}` }}>
          <RiskIcon size={18} style={{ color: riskCfg.color, flexShrink: 0, marginTop: 1 }} />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-body font-semibold text-white text-sm">{title} Result</span>
              {petName && <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>— {petName}</span>}
              <span className="status-badge" style={{ background: riskCfg.bg, color: riskCfg.color }}>{riskCfg.label}</span>
            </div>
            {result.confidence > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
                  <div className="h-full rounded-full" style={{ width: `${result.confidence}%`, background: riskCfg.color }} />
                </div>
                <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>{result.confidence}% confidence</span>
              </div>
            )}
            <p className="font-body text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{result.summary}</p>
          </div>
        </div>

        {/* Observations */}
        {result.observations.length > 0 && (
          <div className="liquid-glass rounded-2xl p-4">
            <h4 className="font-body text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "rgba(255,255,255,0.45)" }}>Observations</h4>
            <ul className="space-y-1">
              {result.observations.map((o, i) => (
                <li key={i} className="flex items-start gap-2 font-body text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                  <span style={{ color: "rgba(255,255,255,0.3)", marginTop: 2 }}>·</span>{o}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Concerns */}
        {result.possibleConcerns.length > 0 && (
          <div className="liquid-glass rounded-2xl p-4">
            <h4 className="font-body text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "#fbbf24" }}>Possible Concerns</h4>
            <ul className="space-y-1">
              {result.possibleConcerns.map((c, i) => (
                <li key={i} className="flex items-start gap-2 font-body text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                  <AlertTriangle size={12} style={{ color: "#fbbf24", flexShrink: 0, marginTop: 3 }} />{c}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Allergen warnings */}
        {result.allergenWarnings && result.allergenWarnings.length > 0 && (
          <div className="liquid-glass rounded-2xl p-4" style={{ borderLeft: "3px solid #f87171" }}>
            <h4 className="font-body text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "#f87171" }}>⚠ Allergen Warning</h4>
            {result.allergenWarnings.map((w, i) => <p key={i} className="font-body text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{w}</p>)}
          </div>
        )}

        {/* Recommendation */}
        <div className="liquid-glass rounded-2xl p-4">
          <h4 className="font-body text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>Recommendation</h4>
          <p className="font-body text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{result.recommendation}</p>
        </div>

        {/* Disclaimer */}
        <div className="liquid-glass rounded-2xl p-3 flex items-start gap-2">
          <Info size={13} style={{ color: "rgba(255,255,255,0.35)", flexShrink: 0, marginTop: 2 }} />
          <p className="font-body" style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>{result.disclaimer}</p>
        </div>

        <button onClick={reset} className="liquid-glass rounded-full font-body text-sm text-white glass-hover w-full" style={{ padding: "10px 0" }}>
          New Analysis
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-heading italic text-white" style={{ fontSize: "1.3rem", lineHeight: 1.1, marginBottom: 4 }}>{title}</h3>
        <p className="font-body text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>{description}</p>
      </div>

      {error && (
        <div className="liquid-glass rounded-xl p-3 flex items-start gap-2" style={{ borderLeft: "3px solid #f87171" }}>
          <AlertTriangle size={14} style={{ color: "#f87171", flexShrink: 0, marginTop: 1 }} />
          <p className="font-body text-sm" style={{ color: "#f87171" }}>{error}</p>
        </div>
      )}

      {/* Camera view */}
      {cameraActive && (
        <div className="liquid-glass rounded-2xl overflow-hidden">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video ref={videoRef} autoPlay playsInline className="w-full" style={{ maxHeight: 280, objectFit: "cover" }} />
          <div className="p-3 flex gap-2">
            <button onClick={capturePhoto} className="flex-1 liquid-glass-strong rounded-full font-body text-sm text-white font-medium" style={{ padding: "10px 0" }}>
              📸 Capture
            </button>
            <button onClick={stopCamera} className="liquid-glass rounded-full font-body text-sm" style={{ padding: "10px 16px", color: "rgba(255,255,255,0.55)" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Image preview */}
      {image && !cameraActive && (
        <div className="liquid-glass rounded-2xl overflow-hidden relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Preview" className="w-full" style={{ maxHeight: 240, objectFit: "cover" }} />
          <button onClick={reset} className="absolute top-2 right-2 liquid-glass rounded-full flex items-center justify-center" style={{ width: 28, height: 28 }}>
            <X size={13} className="text-white" />
          </button>
        </div>
      )}

      {/* Upload / camera buttons */}
      {!image && !cameraActive && (
        <div
          className="liquid-glass rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer"
          style={{ minHeight: 160, padding: 24, border: "1.5px dashed rgba(255,255,255,0.1)" }}
          onClick={() => fileRef.current?.click()}
          onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadFile(f); }}
          onDragOver={(e) => e.preventDefault()}
        >
          <Upload size={24} style={{ color: "rgba(255,255,255,0.35)" }} />
          <p className="font-body text-sm text-center" style={{ color: "rgba(255,255,255,0.45)" }}>
            Drop image here or click to upload
          </p>
          <p className="font-body" style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.28)" }}>JPG, PNG, WEBP — max 10MB</p>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 liquid-glass rounded-full font-body text-sm font-medium text-white flex items-center justify-center gap-2 glass-hover"
          style={{ padding: "10px 0" }}
        >
          <Upload size={14} /> Upload
        </button>
        <button
          onClick={startCamera}
          className="flex-1 liquid-glass rounded-full font-body text-sm font-medium text-white flex items-center justify-center gap-2 glass-hover"
          style={{ padding: "10px 0" }}
        >
          <Camera size={14} /> Camera
        </button>
      </div>

      {/* Mobile file input with camera capture */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) loadFile(f); }}
      />
      <canvas ref={canvasRef} className="hidden" />

      {image && (
        <button
          onClick={analyze}
          disabled={isAnalyzing}
          className="w-full liquid-glass-strong rounded-full font-body font-semibold text-white flex items-center justify-center gap-2"
          style={{ padding: "12px 0", opacity: isAnalyzing ? 0.7 : 1 }}
        >
          {isAnalyzing
            ? <><Loader2 size={16} className="animate-spin" /> Analyzing{petName ? ` ${petName}'s` : ""}…</>
            : "Analyze"}
        </button>
      )}

      <div className="liquid-glass rounded-xl p-3 flex items-start gap-2">
        <Info size={12} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0, marginTop: 1 }} />
        <p className="font-body" style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.3)", lineHeight: 1.5 }}>
          Petto provides educational health information. It does not diagnose disease or replace veterinary care.
        </p>
      </div>
    </div>
  );
}
