"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  MapPin, Wifi, QrCode, AlertTriangle, Shield, Plus, Trash2,
  Navigation, RefreshCw, Download, Eye, CheckCircle, Radio, X,
  Smartphone, Copy, Link2Off, RotateCcw, FileText, Save, Pill,
  Syringe, Scissors,
} from "lucide-react";

const MapComponent = dynamic(() => import("@/components/petto-find/MapPanel"), { ssr: false });

/* ── Types ───────────────────────────────────────────────────────── */
interface LocalPet {
  id: string; name: string; species: string; breed?: string;
  photoUrl?: string; healthStatus?: string;
}
interface LocationRecord {
  id: string; petId: string; lat: number; lng: number;
  source: string; createdAt: string;
}
interface SafeZone {
  id: string; petId: string; name: string; lat: number; lng: number;
  radius: number; color: string; isActive: boolean;
}
interface EmergencyStatus {
  petId: string; isLost: boolean; activatedAt?: string;
  contactPhone?: string; rewardAmount?: number; notes?: string;
  lastSeenLat?: number; lastSeenLng?: number; lastSeenAddress?: string;
}
interface Identification {
  id: string; petId: string; publicToken: string; qrToken: string;
  nfcUrl?: string; isActive: boolean; createdAt: string; updatedAt: string;
}
interface ProfileSettings {
  petId: string;
  showName: boolean; showPhoto: boolean; showBreed: boolean; showAge: boolean;
  showWeight: boolean; showMicrochip: boolean;
  showAllergies: boolean; showConditions: boolean; showChronicConditions: boolean;
  showSurgeries: boolean; showMedications: boolean; showVaccinations: boolean;
  showTutorName: boolean; showTutorPhone: boolean; showVetPhone: boolean;
  tutorName: string | null; tutorPhone: string | null;
  vetName: string | null; vetPhone: string | null; emergencyNote: string | null;
}
interface MedicalRecord {
  allergies: string | null; conditions: string | null;
  chronicConditions: string | null; surgeries: string | null;
}

type Tab = "map" | "nfc" | "emergency" | "settings" | "prontuario";

/* ── Helpers ─────────────────────────────────────────────────────── */
function speciesEmoji(s?: string) {
  if (s === "CAT") return "🐱";
  if (s === "RABBIT") return "🐰";
  if (s === "BIRD") return "🐦";
  return "🐶";
}

const BASE = typeof window !== "undefined" ? window.location.origin : "https://petto.app";

/* Toggle row for privacy settings */
function PrivacyToggle({
  label, description, value, onChange,
}: {
  label: string; description?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
      <div>
        <p style={{ color: "var(--txt-primary)", fontSize: "0.82rem", fontWeight: 500, margin: 0 }}>{label}</p>
        {description && <p style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: "2px 0 0" }}>{description}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
          background: value ? "#0D9488" : "var(--bg-hover)",
          transition: "background 0.2s", position: "relative", flexShrink: 0,
        }}
      >
        <span style={{
          position: "absolute", top: 3, left: value ? 23 : 3,
          width: 18, height: 18, borderRadius: "50%", background: "#fff",
          transition: "left 0.2s", display: "block",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }} />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════ */
export default function PettoFindPage() {
  /* Pets */
  const [pets, setPets]             = useState<LocalPet[]>([]);
  const [selectedPet, setSelectedPet] = useState<LocalPet | null>(null);
  const [tab, setTab]               = useState<Tab>("map");

  /* Map */
  const [locations, setLocations]   = useState<LocationRecord[]>([]);
  const [safeZones, setSafeZones]   = useState<SafeZone[]>([]);
  const [currentPos, setCurrentPos] = useState<[number, number] | null>(null);
  const [trackingActive, setTracking] = useState(false);
  const trackRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* NFC / QR */
  const [ident, setIdent]           = useState<Identification | null>(null);
  const [qrDataUrl, setQrDataUrl]   = useState<string | null>(null);
  const [qrLoading, setQrLoading]   = useState(false);
  const [copied, setCopied]         = useState(false);
  const [nfcSupported, setNfcSupported] = useState(false);
  const [nfcWriting, setNfcWriting] = useState(false);
  const [nfcMsg, setNfcMsg]         = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  /* Emergency */
  const [emergency, setEmergency]   = useState<EmergencyStatus | null>(null);
  const [emgPhone, setEmgPhone]     = useState("");
  const [emgReward, setEmgReward]   = useState("");
  const [emgNotes, setEmgNotes]     = useState("");
  const [emgSaving, setEmgSaving]   = useState(false);

  /* Safe zone */
  const [addingZone, setAddingZone] = useState(false);
  const [zoneName, setZoneName]     = useState("");
  const [zoneRadius, setZoneRadius] = useState("200");
  const [zonePickMode, setZonePickMode] = useState(false);
  const [pickedLatLng, setPickedLatLng] = useState<[number, number] | null>(null);

  /* Prontuário / Privacy */
  const [settings, setSettings]     = useState<ProfileSettings | null>(null);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSaved, setSettingsSaved]   = useState(false);
  const [medical, setMedical]       = useState<MedicalRecord>({ allergies: null, conditions: null, chronicConditions: null, surgeries: null });
  const [medSaving, setMedSaving]   = useState(false);
  const [medSaved, setMedSaved]     = useState(false);

  /* ── Init ────────────────────────────────────────────────────── */
  useEffect(() => {
    setNfcSupported(typeof window !== "undefined" && "NDEFReader" in window);
    const stored = JSON.parse(localStorage.getItem("petto_pets") || "[]") as LocalPet[];
    setPets(stored);
    if (stored.length > 0) setSelectedPet(stored[0]);
  }, []);

  useEffect(() => {
    if (!selectedPet) return;
    loadAll(selectedPet.id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPet]);

  const loadAll = useCallback(async (petId: string) => {
    // Reset NFC message when switching pets
    setNfcMsg(null);

    fetch(`/api/petto-find/identification?petId=${petId}`)
      .then(r => r.json()).then(setIdent).catch(() => null);
    fetch(`/api/petto-find/location?petId=${petId}&limit=50`)
      .then(r => r.json()).then(d => setLocations(Array.isArray(d) ? d : [])).catch(() => []);
    fetch(`/api/petto-find/safezones?petId=${petId}`)
      .then(r => r.json()).then(d => setSafeZones(Array.isArray(d) ? d : [])).catch(() => []);
    fetch(`/api/petto-find/emergency?petId=${petId}`)
      .then(r => r.json()).then(d => {
        setEmergency(d);
        setEmgPhone(d.contactPhone || "");
        setEmgReward(d.rewardAmount ? String(d.rewardAmount) : "");
        setEmgNotes(d.notes || "");
      }).catch(() => null);
    // Load privacy settings
    fetch(`/api/petto-find/profile-settings?petId=${petId}`)
      .then(r => r.json()).then(d => setSettings(d)).catch(() => null);
    // Load medical record fields
    fetch(`/api/petto-find/medical-record?petId=${petId}`)
      .then(r => r.json()).then(d => {
        if (d.pet) setMedical({ allergies: d.pet.allergies, conditions: d.pet.conditions, chronicConditions: d.pet.chronicConditions, surgeries: d.pet.surgeries });
      }).catch(() => {
        // Fallback: load from localStorage pet fields
        const lp = (JSON.parse(localStorage.getItem("petto_pets") || "[]") as Array<Record<string, string>>)
          .find(p => p.id === petId);
        if (lp) setMedical({ allergies: lp.allergies || null, conditions: lp.conditions || null, chronicConditions: lp.chronicConditions || null, surgeries: lp.previousSurgeries || null });
      });
  }, []);

  /* ── QR load ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (!ident || !selectedPet) return;
    if (!ident.isActive) { setQrDataUrl(null); return; }
    setQrLoading(true);
    const url = `${BASE}/nfc/${selectedPet.id}`;
    fetch(`/api/petto-find/qrcode?url=${encodeURIComponent(url)}&size=280`)
      .then(r => r.blob())
      .then(blob => setQrDataUrl(URL.createObjectURL(blob)))
      .catch(() => setQrDataUrl(null))
      .finally(() => setQrLoading(false));
  }, [ident, selectedPet]);

  /* ── Tracking ────────────────────────────────────────────────── */
  function startTracking() {
    if (!selectedPet) return;
    setTracking(true);
    function grab() {
      navigator.geolocation.getCurrentPosition(pos => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setCurrentPos(coords);
        postLocation(selectedPet!.id, pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      }, null, { enableHighAccuracy: true });
    }
    grab();
    trackRef.current = setInterval(grab, 30000);
  }
  function stopTracking() {
    setTracking(false);
    if (trackRef.current) clearInterval(trackRef.current);
  }
  async function postLocation(petId: string, lat: number, lng: number, accuracy?: number) {
    try {
      const res = await fetch("/api/petto-find/location", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId, lat, lng, accuracy, source: "GPS" }),
      });
      if (res.ok) {
        const record = await res.json();
        setLocations(prev => [record, ...prev.slice(0, 49)]);
      }
    } catch { /* ignore */ }
  }

  /* ── Safe zones ──────────────────────────────────────────────── */
  async function saveZone() {
    if (!selectedPet || !pickedLatLng || !zoneName.trim()) return;
    const res = await fetch("/api/petto-find/safezones", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ petId: selectedPet.id, name: zoneName.trim(), lat: pickedLatLng[0], lng: pickedLatLng[1], radius: parseInt(zoneRadius, 10) }),
    });
    if (res.ok) {
      const zone = await res.json();
      setSafeZones(prev => [...prev, zone]);
      setAddingZone(false); setZoneName(""); setZoneRadius("200"); setPickedLatLng(null); setZonePickMode(false);
    }
  }
  async function deleteZone(id: string) {
    await fetch(`/api/petto-find/safezones?id=${id}`, { method: "DELETE" });
    setSafeZones(prev => prev.filter(z => z.id !== id));
  }

  /* ── Emergency ───────────────────────────────────────────────── */
  async function toggleLost(isLost: boolean) {
    if (!selectedPet) return;
    setEmgSaving(true);
    const body: Record<string, unknown> = { petId: selectedPet.id, isLost };
    if (isLost) {
      if (emgPhone)   body.contactPhone  = emgPhone;
      if (emgReward)  body.rewardAmount  = parseFloat(emgReward);
      if (emgNotes)   body.notes         = emgNotes;
      if (currentPos) { body.lastSeenLat = currentPos[0]; body.lastSeenLng = currentPos[1]; }
    }
    try {
      const res = await fetch("/api/petto-find/emergency", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) setEmergency(await res.json());
    } finally { setEmgSaving(false); }
  }

  /* ── NFC actions ─────────────────────────────────────────────── */
  async function rotateQr() {
    if (!selectedPet) return;
    setQrLoading(true);
    try {
      const res = await fetch("/api/petto-find/identification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ petId: selectedPet.id }) });
      if (res.ok) setIdent(await res.json());
    } finally { setQrLoading(false); }
  }

  async function deactivateTag() {
    if (!selectedPet) return;
    setDeactivating(true);
    try {
      const res = await fetch("/api/petto-find/identification", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId: selectedPet.id, isActive: false }),
      });
      if (res.ok) { setIdent(await res.json()); setNfcMsg({ type: "ok", text: "Tag desativada. Qualquer leitura retornará uma mensagem de tag desvinculada." }); }
    } finally { setDeactivating(false); }
  }

  async function reactivateTag() {
    if (!selectedPet) return;
    setDeactivating(true);
    try {
      const res = await fetch("/api/petto-find/identification", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId: selectedPet.id, isActive: true }),
      });
      if (res.ok) { setIdent(await res.json()); setNfcMsg({ type: "ok", text: "Tag reativada. O prontuário público está acessível novamente." }); }
    } finally { setDeactivating(false); }
  }

  async function writeNfcTag() {
    if (!nfcSupported || !selectedPet) return;
    const url = `${BASE}/nfc/${selectedPet.id}`;
    setNfcWriting(true);
    setNfcMsg(null);
    try {
      // @ts-expect-error NDEFReader not in TS lib
      const ndef = new window.NDEFReader();
      await ndef.write({ records: [{ recordType: "url", data: url }] });
      setNfcMsg({ type: "ok", text: `Tag gravada com sucesso! Aproxime qualquer celular à tag para abrir o prontuário de ${selectedPet.name}.` });
    } catch (err) {
      setNfcMsg({ type: "err", text: "Erro ao gravar tag: " + (err instanceof Error ? err.message : String(err)) });
    } finally {
      setNfcWriting(false);
    }
  }

  function copyUrl() {
    if (!selectedPet) return;
    navigator.clipboard.writeText(`${BASE}/nfc/${selectedPet.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function downloadQr() {
    if (!qrDataUrl || !selectedPet) return;
    const a = document.createElement("a"); a.href = qrDataUrl;
    a.download = `petto-qr-${selectedPet.name}.png`; a.click();
  }

  /* ── Save privacy settings ───────────────────────────────────── */
  async function saveSettings() {
    if (!selectedPet || !settings) return;
    setSettingsSaving(true);
    try {
      const res = await fetch("/api/petto-find/profile-settings", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, petId: selectedPet.id }),
      });
      if (res.ok) { setSettings(await res.json()); setSettingsSaved(true); setTimeout(() => setSettingsSaved(false), 2500); }
    } finally { setSettingsSaving(false); }
  }

  /* ── Save medical record ─────────────────────────────────────── */
  async function saveMedical() {
    if (!selectedPet) return;
    setMedSaving(true);
    try {
      const res = await fetch("/api/petto-find/medical-record", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId: selectedPet.id, ...medical }),
      });
      if (res.ok) { setMedSaved(true); setTimeout(() => setMedSaved(false), 2500); }
    } finally { setMedSaving(false); }
  }

  const handleMapClick = useCallback((lat: number, lng: number) => {
    if (zonePickMode) setPickedLatLng([lat, lng]);
  }, [zonePickMode]);

  /* Derived */
  const nfcUrl  = selectedPet ? `${BASE}/nfc/${selectedPet.id}` : "";
  const isLost  = emergency?.isLost ?? false;
  const latestLoc = locations[0] ?? null;
  const tagActive = ident?.isActive !== false; // true if no record or isActive=true

  /* ═══════════════ RENDER ════════════════════════════════════════ */
  return (
    <PettoPageLayout>
      <div className="page-shell" style={{ minHeight: "calc(100vh - 56px)", background: "var(--bg-page)" }}>

        {/* ── Page header ──────────────────────────────────────────── */}
        <div style={{ padding: "24px 20px 0", maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--txt-primary)", margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "#0D9488" }}>🐾</span> Petto Find
              </h1>
              <p style={{ color: "var(--txt-secondary)", fontSize: "0.85rem", margin: "4px 0 0" }}>
                Localização, NFC, QR Code e modo emergência para {selectedPet?.name ?? "seus pets"}
              </p>
            </div>

            {pets.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {pets.map(p => (
                  <button key={p.id} onClick={() => setSelectedPet(p)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", borderRadius: 20, border: selectedPet?.id === p.id ? "2px solid #0D9488" : "1px solid var(--border)", background: selectedPet?.id === p.id ? "rgba(13,148,136,0.1)" : "var(--bg-surface)", color: selectedPet?.id === p.id ? "#0D9488" : "var(--txt-secondary)", cursor: "pointer", fontSize: "0.82rem", fontWeight: 500, transition: "all 0.15s" }}>
                    <span>{speciesEmoji(p.species)}</span>
                    {p.name}
                    {isLost && selectedPet?.id === p.id && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444" }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Emergency banner */}
          {isLost && (
            <div style={{ marginTop: 14, padding: "12px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, display: "flex", alignItems: "center", gap: 10 }}>
              <AlertTriangle size={16} style={{ color: "#ef4444", flexShrink: 0 }} />
              <span style={{ color: "#ef4444", fontSize: "0.85rem", fontWeight: 600, flex: 1 }}>
                {selectedPet?.name} está marcado como DESAPARECIDO — a página pública exibe alerta vermelho
              </span>
              <button onClick={() => toggleLost(false)} style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, color: "#ef4444", padding: "4px 12px", fontSize: "0.78rem", cursor: "pointer", fontWeight: 600 }}>
                Encontrado ✓
              </button>
            </div>
          )}

          {/* Tabs */}
          <div style={{ display: "flex", gap: 2, marginTop: 20, borderBottom: "1px solid var(--border)", overflowX: "auto" }}>
            {([
              { id: "map",        label: "Mapa",           icon: <MapPin size={13} /> },
              { id: "nfc",        label: "NFC & QR",       icon: <QrCode size={13} /> },
              { id: "emergency",  label: "Emergência",     icon: <AlertTriangle size={13} />, alert: isLost },
              { id: "settings",   label: "Zonas Seguras",  icon: <Shield size={13} /> },
              { id: "prontuario", label: "Prontuário",     icon: <FileText size={13} /> },
            ] as const).map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 14px", border: "none", background: "transparent", borderBottom: tab === t.id ? "2px solid #0D9488" : "2px solid transparent", color: tab === t.id ? "#0D9488" : "var(--txt-secondary)", cursor: "pointer", fontSize: "0.8rem", fontWeight: tab === t.id ? 600 : 400, transition: "all 0.15s", marginBottom: -1, borderRadius: "4px 4px 0 0", position: "relative", whiteSpace: "nowrap" }}>
                {t.icon} {t.label}
                {'alert' in t && t.alert && <span style={{ position: "absolute", top: 6, right: 4, width: 6, height: 6, borderRadius: "50%", background: "#ef4444" }} />}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tab content ──────────────────────────────────────────── */}
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 20px 40px" }}>

          {/* ════ MAP ════ */}
          {tab === "map" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
              <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
                <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border)" }}>
                  <MapPin size={15} style={{ color: "#0D9488" }} />
                  <span style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 600, flex: 1 }}>{selectedPet?.name ?? "Selecione um pet"} — Rastreamento</span>
                  <button onClick={trackingActive ? stopTracking : startTracking} disabled={!selectedPet} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", background: trackingActive ? "rgba(239,68,68,0.15)" : "rgba(13,148,136,0.15)", color: trackingActive ? "#ef4444" : "#0D9488", fontSize: "0.78rem", fontWeight: 600 }}>
                    {trackingActive ? <><Radio size={12} style={{ animation: "pulse 1s infinite" }} /> Parar</> : <><Navigation size={12} /> Rastrear</>}
                  </button>
                </div>
                <div style={{ height: 450 }}>
                  <MapComponent locations={locations} safeZones={safeZones} currentPos={currentPos} pickMode={zonePickMode} onMapClick={handleMapClick} pickedLatLng={pickedLatLng} />
                </div>
                {latestLoc && (
                  <div style={{ padding: "10px 16px", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                    <MapPin size={12} style={{ color: "var(--txt-muted)" }} />
                    <span style={{ color: "var(--txt-muted)", fontSize: "0.72rem" }}>
                      {latestLoc.lat.toFixed(5)}, {latestLoc.lng.toFixed(5)} — {new Date(latestLoc.createdAt).toLocaleString("pt-BR")} — {latestLoc.source}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="glass-card" style={{ padding: 16 }}>
                  <h3 style={{ color: "var(--txt-primary)", fontSize: "0.8rem", fontWeight: 600, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 6 }}>
                    <Navigation size={13} style={{ color: "#0D9488" }} /> Histórico de Posições
                  </h3>
                  {locations.length === 0 ? (
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", textAlign: "center", padding: "16px 0" }}>Nenhuma posição registrada.<br />Inicie o rastreamento.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 300, overflowY: "auto" }}>
                      {locations.map((l, i) => (
                        <div key={l.id} style={{ padding: "8px 10px", borderRadius: 8, background: i === 0 ? "rgba(13,148,136,0.08)" : "var(--bg-hover)", border: i === 0 ? "1px solid rgba(13,148,136,0.2)" : "1px solid transparent" }}>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", fontWeight: i === 0 ? 600 : 400 }}>{l.source}</span>
                            <span style={{ color: "var(--txt-muted)", fontSize: "0.68rem" }}>{new Date(l.createdAt).toLocaleTimeString("pt-BR")}</span>
                          </div>
                          <p style={{ color: "var(--txt-muted)", fontSize: "0.68rem", margin: "2px 0 0" }}>{l.lat.toFixed(5)}, {l.lng.toFixed(5)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {ident && (
                  <div className="glass-card" style={{ padding: 16 }}>
                    <h3 style={{ color: "var(--txt-primary)", fontSize: "0.8rem", fontWeight: 600, margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                      <Wifi size={13} style={{ color: tagActive ? "#0D9488" : "#ef4444" }} />
                      Tag NFC
                      <span style={{ marginLeft: "auto", fontSize: "0.65rem", padding: "2px 8px", borderRadius: 10, background: tagActive ? "rgba(13,148,136,0.1)" : "rgba(239,68,68,0.1)", color: tagActive ? "#0D9488" : "#ef4444", fontWeight: 600 }}>
                        {tagActive ? "Ativa" : "Desativada"}
                      </span>
                    </h3>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: "0 0 8px", wordBreak: "break-all" }}>{nfcUrl}</p>
                    <button onClick={copyUrl} style={{ width: "100%", padding: "7px 0", borderRadius: 8, border: "1px solid var(--border)", background: copied ? "rgba(13,148,136,0.1)" : "var(--bg-hover)", color: copied ? "#0D9488" : "var(--txt-secondary)", cursor: "pointer", fontSize: "0.75rem", fontWeight: copied ? 600 : 400 }}>
                      {copied ? "✓ Copiado!" : "Copiar URL"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════ NFC & QR ════ */}
          {tab === "nfc" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>

              {/* ── NFC Card ── */}
              <div className="glass-card" style={{ padding: 24 }}>
                {/* Header */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: tagActive ? "rgba(13,148,136,0.1)" : "rgba(239,68,68,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Wifi size={18} style={{ color: tagActive ? "#0D9488" : "#ef4444" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h2 style={{ color: "var(--txt-primary)", fontSize: "1rem", fontWeight: 700, margin: 0 }}>Tag NFC</h2>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", margin: 0 }}>
                      {ident ? (tagActive ? "Tag vinculada e ativa" : "Tag desativada — leituras retornam erro") : "Nenhuma tag vinculada ainda"}
                    </p>
                  </div>
                  {ident && (
                    <span style={{ fontSize: "0.65rem", padding: "3px 10px", borderRadius: 20, fontWeight: 700, background: tagActive ? "rgba(13,148,136,0.1)" : "rgba(239,68,68,0.1)", color: tagActive ? "#0D9488" : "#ef4444", border: `1px solid ${tagActive ? "rgba(13,148,136,0.3)" : "rgba(239,68,68,0.3)"}` }}>
                      {tagActive ? "ATIVA" : "INATIVA"}
                    </span>
                  )}
                </div>

                {/* URL box */}
                <div style={{ background: "var(--bg-hover)", borderRadius: 10, padding: "11px 14px", marginBottom: 12 }}>
                  <p style={{ color: "var(--txt-muted)", fontSize: "0.63rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 4px" }}>URL a gravar na tag</p>
                  <p style={{ color: "var(--txt-primary)", fontSize: "0.82rem", fontWeight: 500, margin: 0, wordBreak: "break-all" }}>{nfcUrl || "—"}</p>
                </div>

                {/* Distinction callout */}
                <div style={{ background: "rgba(99,102,241,0.07)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: 10, padding: "10px 13px", marginBottom: 14 }}>
                  <p style={{ color: "#818cf8", fontSize: "0.72rem", margin: 0, lineHeight: 1.6 }}>
                    <strong>Copiar URL</strong> só copia o texto — a tag física precisa ser gravada separadamente com um app NFC (ver instruções abaixo) ou via o botão <strong>Gravar Tag</strong> se você estiver no Chrome Android.
                  </p>
                </div>

                {/* Action buttons */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {/* Copy */}
                  <button onClick={copyUrl} disabled={!nfcUrl} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 0", borderRadius: 10, background: copied ? "rgba(13,148,136,0.15)" : "#0D9488", color: copied ? "#0D9488" : "#fff", border: copied ? "1px solid rgba(13,148,136,0.3)" : "none", cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}>
                    <Copy size={15} /> {copied ? "✓ URL Copiada!" : "Copiar URL (para app NFC externo)"}
                  </button>

                  {/* Web NFC write — only shown on supported browser */}
                  {nfcSupported && tagActive && (
                    <button onClick={writeNfcTag} disabled={nfcWriting || !selectedPet} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 0", borderRadius: 10, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", color: "#818cf8", cursor: nfcWriting ? "not-allowed" : "pointer", fontWeight: 600, fontSize: "0.85rem" }}>
                      <Smartphone size={15} style={nfcWriting ? { animation: "pulse 0.8s infinite" } : {}} />
                      {nfcWriting ? "Aproxime a tag do celular…" : "Gravar Tag NFC (Chrome Android)"}
                    </button>
                  )}

                  {/* Activate / deactivate */}
                  {ident && (
                    tagActive ? (
                      <button onClick={deactivateTag} disabled={deactivating} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 0", borderRadius: 10, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", cursor: deactivating ? "not-allowed" : "pointer", fontSize: "0.82rem", fontWeight: 600 }}>
                        <Link2Off size={14} /> {deactivating ? "Desativando…" : "Desvincular / Desativar Tag"}
                      </button>
                    ) : (
                      <button onClick={reactivateTag} disabled={deactivating} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 0", borderRadius: 10, background: "rgba(13,148,136,0.1)", border: "1px solid rgba(13,148,136,0.3)", color: "#0D9488", cursor: deactivating ? "not-allowed" : "pointer", fontSize: "0.82rem", fontWeight: 600 }}>
                        <RotateCcw size={14} /> {deactivating ? "Reativando…" : "Reativar Tag"}
                      </button>
                    )
                  )}
                </div>

                {/* Feedback message */}
                {nfcMsg && (
                  <div style={{ marginTop: 12, padding: "10px 13px", borderRadius: 10, background: nfcMsg.type === "ok" ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${nfcMsg.type === "ok" ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}` }}>
                    <p style={{ color: nfcMsg.type === "ok" ? "#4ade80" : "#fca5a5", fontSize: "0.78rem", margin: 0, lineHeight: 1.5 }}>{nfcMsg.text}</p>
                  </div>
                )}

                {/* How-to instructions */}
                <div style={{ marginTop: 16, background: "rgba(13,148,136,0.05)", borderRadius: 10, padding: "12px 14px" }}>
                  <p style={{ color: "var(--txt-secondary)", fontSize: "0.75rem", fontWeight: 600, margin: "0 0 7px" }}>Como gravar na tag física (sem Chrome Android):</p>
                  <ol style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: 0, paddingLeft: 16, lineHeight: 1.75 }}>
                    <li>Compre uma tag NFC NTAG213 ou NTAG215 (~R$ 3–8 em lojas ou AliExpress)</li>
                    <li>Instale o app <strong>NFC Tools</strong> (Android) ou <strong>NFC TagWriter</strong> (iOS)</li>
                    <li>Abra o app → Gravar → Adicionar URL</li>
                    <li>Cole a URL copiada acima</li>
                    <li>Aproxime o celular da tag e grave (1–2 segundos)</li>
                    <li>Pronto — qualquer celular com NFC abre o prontuário ao tocar na tag</li>
                  </ol>
                </div>

                {/* Tag metadata */}
                {ident && (
                  <div style={{ marginTop: 12, padding: "10px 13px", background: "var(--bg-hover)", borderRadius: 10, display: "flex", flexDirection: "column", gap: 4 }}>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Info da tag vinculada</p>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.7rem", margin: 0 }}>
                      Criada em: {new Date(ident.createdAt).toLocaleDateString("pt-BR")}
                      {" · "}Última atualização: {new Date(ident.updatedAt).toLocaleDateString("pt-BR")}
                    </p>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.7rem", margin: 0, fontFamily: "monospace", wordBreak: "break-all" }}>
                      Token público: {ident.publicToken.slice(0, 16)}…
                    </p>
                  </div>
                )}
              </div>

              {/* ── QR Card ── */}
              <div className="glass-card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(13,148,136,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <QrCode size={18} style={{ color: "#0D9488" }} />
                  </div>
                  <div>
                    <h2 style={{ color: "var(--txt-primary)", fontSize: "1rem", fontWeight: 700, margin: 0 }}>QR Code</h2>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", margin: 0 }}>Imprima e cole na coleira ou plaquinha</p>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", borderRadius: 12, padding: 16, marginBottom: 16, minHeight: 200 }}>
                  {!tagActive ? (
                    <div style={{ textAlign: "center" }}>
                      <Link2Off size={28} style={{ color: "#d1d5db" }} />
                      <p style={{ color: "#9ca3af", fontSize: "0.78rem", marginTop: 8 }}>Tag desativada — reative para usar o QR</p>
                    </div>
                  ) : qrLoading ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 28, height: 28, border: "3px solid #e5e7eb", borderTopColor: "#0D9488", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                      <span style={{ color: "#6b7280", fontSize: "0.75rem" }}>Gerando…</span>
                    </div>
                  ) : qrDataUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={qrDataUrl} alt="QR Code" style={{ width: 200, height: 200 }} />
                  ) : (
                    <p style={{ color: "#9ca3af", fontSize: "0.8rem" }}>Selecione um pet</p>
                  )}
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={downloadQr} disabled={!qrDataUrl || qrLoading || !tagActive} style={{ flex: 1, padding: "10px 0", borderRadius: 10, background: qrDataUrl && tagActive ? "#0D9488" : "var(--bg-hover)", color: qrDataUrl && tagActive ? "#fff" : "var(--txt-muted)", border: "none", cursor: qrDataUrl && tagActive ? "pointer" : "not-allowed", fontWeight: 600, fontSize: "0.82rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Download size={14} /> Baixar PNG
                  </button>
                  <button onClick={rotateQr} disabled={!selectedPet || qrLoading} title="Gera novo token — QR anterior para de funcionar" style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--bg-hover)", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "var(--txt-secondary)", fontSize: "0.78rem" }}>
                    <RefreshCw size={13} style={qrLoading ? { animation: "spin 0.8s linear infinite" } : {}} />
                    Rotacionar
                  </button>
                </div>
                <p style={{ color: "var(--txt-muted)", fontSize: "0.68rem", textAlign: "center", marginTop: 8, lineHeight: 1.5 }}>
                  Rotacionar invalida o QR anterior — use se perder a plaquinha.<br />A tag NFC <strong>não</strong> é afetada pelo rotacionamento do QR.
                </p>

                {/* Preview link */}
                <div style={{ marginTop: 16, padding: "12px 14px", background: "var(--bg-hover)", borderRadius: 10, display: "flex", alignItems: "center", gap: 10 }}>
                  <Eye size={14} style={{ color: "#0D9488", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ color: "var(--txt-primary)", fontSize: "0.8rem", fontWeight: 600, margin: 0 }}>Perfil público</p>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.7rem", margin: "2px 0 0" }}>O que o finder verá ao escanear</p>
                  </div>
                  <a href={nfcUrl} target="_blank" rel="noopener noreferrer" style={{ padding: "6px 14px", borderRadius: 8, background: "rgba(13,148,136,0.1)", border: "1px solid rgba(13,148,136,0.3)", color: "#0D9488", textDecoration: "none", fontSize: "0.78rem", fontWeight: 600, flexShrink: 0 }}>
                    Abrir →
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ════ EMERGENCY ════ */}
          {tab === "emergency" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
              <div className="glass-card" style={{ padding: 24 }}>
                <h2 style={{ color: "var(--txt-primary)", fontSize: "1rem", fontWeight: 700, margin: "0 0 6px", display: "flex", alignItems: "center", gap: 8 }}>
                  <AlertTriangle size={16} style={{ color: isLost ? "#ef4444" : "#0D9488" }} /> Modo Emergência
                </h2>
                <p style={{ color: "var(--txt-muted)", fontSize: "0.78rem", margin: "0 0 20px" }}>
                  Quando ativado, a página pública exibe um banner vermelho &quot;PET DESAPARECIDO&quot; e o último local visto.
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderRadius: 12, marginBottom: 20, background: isLost ? "rgba(239,68,68,0.08)" : "rgba(34,197,94,0.08)", border: `1px solid ${isLost ? "rgba(239,68,68,0.25)" : "rgba(34,197,94,0.25)"}` }}>
                  {isLost ? <AlertTriangle size={28} style={{ color: "#ef4444" }} /> : <CheckCircle size={28} style={{ color: "#22c55e" }} />}
                  <div>
                    <p style={{ color: isLost ? "#ef4444" : "#22c55e", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                      {isLost ? `${selectedPet?.name} DESAPARECIDO` : `${selectedPet?.name ?? "Pet"} em segurança`}
                    </p>
                    {isLost && emergency?.activatedAt && (
                      <p style={{ color: "rgba(239,68,68,0.7)", fontSize: "0.72rem", margin: "2px 0 0" }}>
                        Desde {new Date(emergency.activatedAt).toLocaleString("pt-BR")}
                      </p>
                    )}
                  </div>
                </div>

                {!isLost && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                    <div>
                      <label style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", fontWeight: 600, display: "block", marginBottom: 4 }}>Telefone de contato</label>
                      <input type="tel" value={emgPhone} onChange={e => setEmgPhone(e.target.value)} placeholder="(24) 99999-9999" className="p-input" style={{ width: "100%" }} />
                    </div>
                    <div>
                      <label style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", fontWeight: 600, display: "block", marginBottom: 4 }}>Recompensa (R$) — opcional</label>
                      <input type="number" value={emgReward} onChange={e => setEmgReward(e.target.value)} placeholder="0" className="p-input" style={{ width: "100%" }} />
                    </div>
                    <div>
                      <label style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", fontWeight: 600, display: "block", marginBottom: 4 }}>Observações</label>
                      <textarea value={emgNotes} onChange={e => setEmgNotes(e.target.value)} placeholder="Ex: Desapareceu no Parque das Acácias às 18h…" rows={3} className="p-input" style={{ width: "100%", resize: "vertical" }} />
                    </div>
                  </div>
                )}

                <button onClick={() => toggleLost(!isLost)} disabled={emgSaving || !selectedPet} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: isLost ? "linear-gradient(135deg,#22c55e,#16a34a)" : "linear-gradient(135deg,#ef4444,#dc2626)", color: "#fff", fontWeight: 700, fontSize: "0.9rem", cursor: emgSaving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  {emgSaving ? <RefreshCw size={15} style={{ animation: "spin 0.8s linear infinite" }} /> : isLost ? <><CheckCircle size={16} /> Marcar como Encontrado</> : <><AlertTriangle size={16} /> Reportar como Desaparecido</>}
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="glass-card" style={{ padding: 20 }}>
                  <h3 style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 600, margin: "0 0 12px" }}>O que acontece ao ativar?</h3>
                  {[
                    { icon: "🚨", text: "Página pública exibe banner vermelho com alerta de desaparecimento" },
                    { icon: "📍", text: "Último local registrado pelo GPS fica visível para o finder" },
                    { icon: "📱", text: "Qualquer leitura da tag NFC ou QR registra o local do scanner automaticamente" },
                    { icon: "📞", text: "Telefone de contato fica destacado na página pública" },
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                      <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
                      <p style={{ color: "var(--txt-secondary)", fontSize: "0.78rem", margin: 0, lineHeight: 1.5 }}>{item.text}</p>
                    </div>
                  ))}
                </div>

                {isLost && emergency?.lastSeenLat && (
                  <div className="glass-card" style={{ padding: 20 }}>
                    <h3 style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 600, margin: "0 0 10px", display: "flex", alignItems: "center", gap: 6 }}>
                      <MapPin size={14} style={{ color: "#ef4444" }} /> Último Local Registrado
                    </h3>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", margin: "0 0 10px" }}>
                      {emergency.lastSeenLat.toFixed(5)}, {emergency.lastSeenLng?.toFixed(5)}
                      {emergency.lastSeenAddress && <><br />{emergency.lastSeenAddress}</>}
                    </p>
                    <a href={`https://maps.google.com/?q=${emergency.lastSeenLat},${emergency.lastSeenLng}`} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", textDecoration: "none", fontSize: "0.78rem", fontWeight: 600 }}>
                      <MapPin size={12} /> Abrir no Google Maps
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════ SAFE ZONES ════ */}
          {tab === "settings" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
              <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)", background: "var(--bg-surface)" }}>
                <div style={{ padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid var(--border)" }}>
                  <Shield size={15} style={{ color: "#0D9488" }} />
                  <span style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 600, flex: 1 }}>
                    Zonas Seguras {zonePickMode && <span style={{ color: "#f59e0b", fontSize: "0.72rem" }}> — Clique no mapa para posicionar</span>}
                  </span>
                  {!addingZone ? (
                    <button onClick={() => setAddingZone(true)} disabled={!selectedPet} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, border: "none", background: "rgba(13,148,136,0.15)", color: "#0D9488", cursor: "pointer", fontSize: "0.78rem", fontWeight: 600 }}>
                      <Plus size={12} /> Nova Zona
                    </button>
                  ) : (
                    <button onClick={() => { setAddingZone(false); setZonePickMode(false); setPickedLatLng(null); }} style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg-hover)", color: "var(--txt-muted)", cursor: "pointer", fontSize: "0.75rem" }}>
                      <X size={12} />
                    </button>
                  )}
                </div>
                {addingZone && (
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", background: "rgba(245,158,11,0.04)", display: "flex", flexWrap: "wrap", gap: 10 }}>
                    <input value={zoneName} onChange={e => setZoneName(e.target.value)} placeholder="Nome da zona (ex: Casa, Parque…)" className="p-input" style={{ flex: 1, minWidth: 160 }} />
                    <input type="number" value={zoneRadius} onChange={e => setZoneRadius(e.target.value)} placeholder="Raio (m)" className="p-input" style={{ width: 100 }} />
                    <button onClick={() => setZonePickMode(v => !v)} style={{ padding: "0 14px", borderRadius: 8, border: `1px solid ${zonePickMode ? "#f59e0b" : "var(--border)"}`, background: zonePickMode ? "rgba(245,158,11,0.1)" : "var(--bg-hover)", color: zonePickMode ? "#f59e0b" : "var(--txt-secondary)", cursor: "pointer", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 6 }}>
                      <MapPin size={12} /> {pickedLatLng ? "✓ Posição selecionada" : "Posicionar no mapa"}
                    </button>
                    <button onClick={saveZone} disabled={!zoneName.trim() || !pickedLatLng} style={{ padding: "0 16px", borderRadius: 8, border: "none", background: zoneName.trim() && pickedLatLng ? "#0D9488" : "var(--bg-hover)", color: zoneName.trim() && pickedLatLng ? "#fff" : "var(--txt-muted)", cursor: zoneName.trim() && pickedLatLng ? "pointer" : "not-allowed", fontWeight: 600, fontSize: "0.82rem" }}>
                      Salvar
                    </button>
                  </div>
                )}
                <div style={{ height: 400 }}>
                  <MapComponent locations={locations} safeZones={safeZones} currentPos={currentPos} pickMode={zonePickMode} onMapClick={handleMapClick} pickedLatLng={pickedLatLng} />
                </div>
              </div>

              <div className="glass-card" style={{ padding: 16 }}>
                <h3 style={{ color: "var(--txt-primary)", fontSize: "0.8rem", fontWeight: 600, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 6 }}>
                  <Shield size={13} style={{ color: "#0D9488" }} /> Zonas cadastradas
                </h3>
                {safeZones.length === 0 ? (
                  <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", textAlign: "center", padding: "16px 0" }}>Nenhuma zona segura ainda.<br />Clique em &quot;Nova Zona&quot; para criar.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {safeZones.map(z => (
                      <div key={z.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "var(--bg-hover)", border: "1px solid var(--border)" }}>
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: z.color, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <p style={{ color: "var(--txt-primary)", fontSize: "0.8rem", fontWeight: 500, margin: 0 }}>{z.name}</p>
                          <p style={{ color: "var(--txt-muted)", fontSize: "0.68rem", margin: "1px 0 0" }}>raio: {z.radius}m</p>
                        </div>
                        <button onClick={() => deleteZone(z.id)} style={{ width: 28, height: 28, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, color: "var(--txt-muted)" }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════ PRONTUÁRIO / PRIVACIDADE ════ */}
          {tab === "prontuario" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>

              {/* ── Medical record fields ── */}
              <div className="glass-card" style={{ padding: 24 }}>
                <h2 style={{ color: "var(--txt-primary)", fontSize: "0.95rem", fontWeight: 700, margin: "0 0 6px", display: "flex", alignItems: "center", gap: 8 }}>
                  <FileText size={16} style={{ color: "#0D9488" }} /> Dados Médicos
                </h2>
                <p style={{ color: "var(--txt-muted)", fontSize: "0.75rem", margin: "0 0 20px", lineHeight: 1.5 }}>
                  Informações exibidas na página pública. Configure a visibilidade de cada campo na seção de privacidade ao lado.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {([
                    { key: "allergies",         label: "Alergias",             icon: <AlertTriangle size={13} style={{ color: "#ef4444" }} />, placeholder: "Ex: Proteína de frango, antibióticos beta-lactâmicos…" },
                    { key: "conditions",        label: "Condições médicas",    icon: <Pill size={13} style={{ color: "#a855f7" }} />,        placeholder: "Ex: Displasia de quadril leve, rinite crônica…" },
                    { key: "chronicConditions", label: "Condições crônicas",   icon: <Syringe size={13} style={{ color: "#f59e0b" }} />,     placeholder: "Ex: Diabetes tipo 1, doença cardíaca…" },
                    { key: "surgeries",         label: "Cirurgias anteriores", icon: <Scissors size={13} style={{ color: "#60a5fa" }} />,    placeholder: "Ex: Castração (2022), remoção de tumor lipoma (2024)…" },
                  ] as const).map(field => (
                    <div key={field.key}>
                      <label style={{ color: "var(--txt-secondary)", fontSize: "0.72rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 5, marginBottom: 5 }}>
                        {field.icon} {field.label}
                      </label>
                      <textarea
                        value={medical[field.key] || ""}
                        onChange={e => setMedical(prev => ({ ...prev, [field.key]: e.target.value || null }))}
                        placeholder={field.placeholder}
                        rows={2}
                        className="p-input"
                        style={{ width: "100%", resize: "vertical", fontSize: "0.82rem" }}
                      />
                    </div>
                  ))}
                </div>

                <button onClick={saveMedical} disabled={medSaving || !selectedPet} style={{ width: "100%", marginTop: 16, padding: "11px 0", borderRadius: 10, border: "none", background: medSaved ? "rgba(34,197,94,0.15)" : "#0D9488", color: medSaved ? "#4ade80" : "#fff", cursor: medSaving ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                  {medSaving ? <RefreshCw size={14} style={{ animation: "spin 0.8s linear infinite" }} /> : medSaved ? <><CheckCircle size={14} /> Dados Salvos!</> : <><Save size={14} /> Salvar Dados Médicos</>}
                </button>
              </div>

              {/* ── Privacy settings ── */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {settings && (
                  <>
                    {/* Contact info */}
                    <div className="glass-card" style={{ padding: 20 }}>
                      <h3 style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 700, margin: "0 0 14px" }}>Contatos públicos</h3>
                      <p style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: "0 0 12px", lineHeight: 1.5 }}>
                        Estes dados são exibidos na página pública para o finder entrar em contato.
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {([
                          { key: "tutorName",  label: "Nome do tutor",     placeholder: "João Silva" },
                          { key: "tutorPhone", label: "Tel. do tutor",     placeholder: "(24) 99999-9999" },
                          { key: "vetName",    label: "Nome do veterinário", placeholder: "Dr. Ana Lima" },
                          { key: "vetPhone",   label: "Tel. do veterinário", placeholder: "(24) 3333-4444" },
                          { key: "emergencyNote", label: "Nota de emergência", placeholder: "Recompensa de R$200 para quem encontrar…" },
                        ] as const).map(f => (
                          <div key={f.key}>
                            <label style={{ color: "var(--txt-muted)", fontSize: "0.68rem", fontWeight: 600, display: "block", marginBottom: 3 }}>{f.label}</label>
                            <input
                              value={(settings[f.key] as string) || ""}
                              onChange={e => setSettings(prev => prev ? { ...prev, [f.key]: e.target.value || null } : prev)}
                              placeholder={f.placeholder}
                              className="p-input"
                              style={{ width: "100%", fontSize: "0.8rem" }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Privacy toggles */}
                    <div className="glass-card" style={{ padding: 20 }}>
                      <h3 style={{ color: "var(--txt-primary)", fontSize: "0.85rem", fontWeight: 700, margin: "0 0 4px" }}>Visibilidade do perfil</h3>
                      <p style={{ color: "var(--txt-muted)", fontSize: "0.72rem", margin: "0 0 12px" }}>O que aparece para o finder na página pública.</p>

                      <div style={{ marginBottom: 12 }}>
                        <p style={{ color: "var(--txt-muted)", fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>Identidade</p>
                        <PrivacyToggle label="Nome" value={settings.showName} onChange={v => setSettings(p => p ? { ...p, showName: v } : p)} />
                        <PrivacyToggle label="Foto" value={settings.showPhoto} onChange={v => setSettings(p => p ? { ...p, showPhoto: v } : p)} />
                        <PrivacyToggle label="Raça" value={settings.showBreed} onChange={v => setSettings(p => p ? { ...p, showBreed: v } : p)} />
                        <PrivacyToggle label="Idade" value={settings.showAge} onChange={v => setSettings(p => p ? { ...p, showAge: v } : p)} />
                        <PrivacyToggle label="Peso" description="Oculto por padrão" value={settings.showWeight} onChange={v => setSettings(p => p ? { ...p, showWeight: v } : p)} />
                        <PrivacyToggle label="Microchip" description="Oculto por padrão" value={settings.showMicrochip} onChange={v => setSettings(p => p ? { ...p, showMicrochip: v } : p)} />
                      </div>

                      <div style={{ marginBottom: 12 }}>
                        <p style={{ color: "var(--txt-muted)", fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>Saúde</p>
                        <PrivacyToggle label="Alergias" value={settings.showAllergies} onChange={v => setSettings(p => p ? { ...p, showAllergies: v } : p)} />
                        <PrivacyToggle label="Condições médicas" value={settings.showConditions} onChange={v => setSettings(p => p ? { ...p, showConditions: v } : p)} />
                        <PrivacyToggle label="Condições crônicas" value={settings.showChronicConditions} onChange={v => setSettings(p => p ? { ...p, showChronicConditions: v } : p)} />
                        <PrivacyToggle label="Cirurgias" description="Oculto por padrão" value={settings.showSurgeries} onChange={v => setSettings(p => p ? { ...p, showSurgeries: v } : p)} />
                        <PrivacyToggle label="Medicamentos" value={settings.showMedications} onChange={v => setSettings(p => p ? { ...p, showMedications: v } : p)} />
                        <PrivacyToggle label="Vacinas" value={settings.showVaccinations} onChange={v => setSettings(p => p ? { ...p, showVaccinations: v } : p)} />
                      </div>

                      <div>
                        <p style={{ color: "var(--txt-muted)", fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>Contato</p>
                        <PrivacyToggle label="Nome do tutor" value={settings.showTutorName} onChange={v => setSettings(p => p ? { ...p, showTutorName: v } : p)} />
                        <PrivacyToggle label="Telefone do tutor" value={settings.showTutorPhone} onChange={v => setSettings(p => p ? { ...p, showTutorPhone: v } : p)} />
                        <PrivacyToggle label="Telefone do veterinário" description="Oculto por padrão" value={settings.showVetPhone} onChange={v => setSettings(p => p ? { ...p, showVetPhone: v } : p)} />
                      </div>
                    </div>

                    <button onClick={saveSettings} disabled={settingsSaving} style={{ width: "100%", padding: "12px 0", borderRadius: 10, border: "none", background: settingsSaved ? "rgba(34,197,94,0.15)" : "#0D9488", color: settingsSaved ? "#4ade80" : "#fff", cursor: settingsSaving ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                      {settingsSaving ? <RefreshCw size={14} style={{ animation: "spin 0.8s linear infinite" }} /> : settingsSaved ? <><CheckCircle size={14} /> Configurações Salvas!</> : <><Save size={14} /> Salvar Configurações de Privacidade</>}
                    </button>
                  </>
                )}
                {!settings && (
                  <div className="glass-card" style={{ padding: 20, textAlign: "center" }}>
                    <p style={{ color: "var(--txt-muted)", fontSize: "0.78rem" }}>Selecione um pet para ver as configurações.</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </PettoPageLayout>
  );
}
