"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Phone, AlertTriangle, Heart, Shield, Pill,
  Syringe, MapPin, ExternalLink,
  Scissors, Activity, Info, ChevronDown, ChevronUp,
} from "lucide-react";

/* ── Types ──────────────────────────────────────────────────────── */
interface SurgeryEvent {
  title: string;
  date: string;
  description: string | null;
  vetName: string | null;
  clinicName: string | null;
}

interface PublicPet {
  id: string;
  tagActive: boolean;
  name: string;
  species: string;
  breed: string | null;
  sex: string;
  birthDate: string | null;
  weight: number | null;
  color: string | null;
  photoUrl: string | null;
  microchipId: string | null;
  // Medical
  allergies: string | null;
  conditions: string | null;
  chronicConditions: string | null;
  surgeries: string | null;
  // Emergency
  isLost: boolean;
  emergencyNote: string | null;
  lastSeenLat: number | null;
  lastSeenLng: number | null;
  lastSeenAt: string | null;
  // Contacts
  tutorName: string | null;
  contactPhone: string | null;
  vetName: string | null;
  vetPhone: string | null;
  // Health records
  vaccinations: { vaccine: string; date: string; nextDue: string | null; vetName: string | null }[];
  medications: { name: string; dosage: string | null; frequency: string | null; reason: string | null }[];
  surgeryEvents: SurgeryEvent[];
}

/* ── Helpers ────────────────────────────────────────────────────── */
function calcAge(d?: string | null) {
  if (!d) return "—";
  const ms = Date.now() - new Date(d).getTime();
  const years = Math.floor(ms / (365.25 * 86400000));
  if (years < 1) {
    const months = Math.floor(ms / (30.44 * 86400000));
    return `${months} ${months === 1 ? "mês" : "meses"}`;
  }
  return `${years} ${years === 1 ? "ano" : "anos"}`;
}

function speciesEmoji(s: string) {
  if (s === "CAT")    return "🐱";
  if (s === "RABBIT") return "🐰";
  if (s === "BIRD")   return "🐦";
  return "🐶";
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

/* Collapsible section */
function Section({
  title, icon, color, bg, border, children, defaultOpen = true,
}: {
  title: string; icon: React.ReactNode; color: string; bg: string; border: string;
  children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 16, overflow: "hidden" }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8,
          padding: "13px 16px", background: "transparent", border: "none", cursor: "pointer",
        }}
      >
        <span style={{ color }}>{icon}</span>
        <span style={{ color, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", flex: 1, textAlign: "left" }}>
          {title}
        </span>
        {open
          ? <ChevronUp  size={14} style={{ color, opacity: 0.6 }} />
          : <ChevronDown size={14} style={{ color, opacity: 0.6 }} />}
      </button>
      {open && <div style={{ padding: "0 16px 16px" }}>{children}</div>}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function NfcPetPage() {
  const params  = useParams();
  const petId   = params?.petId as string;

  const [pet,     setPet]     = useState<PublicPet | null>(null);
  const [loading, setLoading] = useState(true);
  const [revoked, setRevoked] = useState(false);
  const [error,   setError]   = useState(false);

  useEffect(() => {
    if (!petId) return;

    async function load() {
      setLoading(true);
      setRevoked(false);
      setError(false);

      // Silently try geolocation to enrich the scan record
      let lat: number | null = null;
      let lng: number | null = null;
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 4000 })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      } catch { /* denied — that's fine */ }

      // ── 1. Try the Prisma API ─────────────────────────────────
      const qs = new URLSearchParams({ source: "NFC_SCAN" });
      if (lat !== null) qs.set("lat", String(lat));
      if (lng !== null) qs.set("lng", String(lng));

      try {
        const res = await fetch(`/api/petto-find/public/${petId}?${qs}`);

        // 410 = tag deliberately deactivated by owner
        if (res.status === 410) { setRevoked(true); setLoading(false); return; }

        if (res.ok) {
          const data: PublicPet = await res.json();

          // Merge missing fields from localStorage (pets stored only locally)
          try {
            const local = (JSON.parse(localStorage.getItem("petto_pets") || "[]") as Array<Record<string, string>>)
              .find(p => p.id === petId);
            if (local) {
              if (!data.allergies)         data.allergies         = local.allergies         || null;
              if (!data.conditions)        data.conditions        = local.conditions        || null;
              if (!data.chronicConditions) data.chronicConditions = local.chronicConditions || null;
              if (!data.contactPhone)      data.contactPhone      = local.tutorPhone        || null;
              if (!data.tutorName)         data.tutorName         = local.tutorName         || null;
              if (!data.vetPhone)          data.vetPhone          = local.vetPhone          || null;
              if (!data.vetName)           data.vetName           = local.vetName           || null;
            }
          } catch { /* ignore localStorage errors */ }

          // Merge vaccinations/medications from localStorage if Prisma returned none
          if (data.vaccinations.length === 0) {
            try {
              const lv = (JSON.parse(localStorage.getItem("petto_vaccinations") || "[]") as Array<Record<string, string>>)
                .filter(v => v.petId === petId);
              data.vaccinations = lv.map(v => ({ vaccine: v.vaccine, date: v.date, nextDue: v.nextDue ?? null, vetName: v.vetName ?? null }));
            } catch { /* ignore */ }
          }
          if (data.medications.length === 0) {
            try {
              const lm = (JSON.parse(localStorage.getItem("petto_medications") || "[]") as Array<Record<string, string | boolean>>)
                .filter(m => m.petId === petId && m.isActive);
              data.medications = lm.map(m => ({ name: m.name as string, dosage: (m.dosage as string) || null, frequency: (m.frequency as string) || null, reason: (m.reason as string) || null }));
            } catch { /* ignore */ }
          }

          setPet(data);
          setLoading(false);
          return;
        }
      } catch { /* network error — fall through */ }

      // ── 2. Fallback: localStorage only ───────────────────────
      try {
        const pets = JSON.parse(localStorage.getItem("petto_pets") || "[]") as Array<Record<string, string>>;
        const local = pets.find(p => p.id === petId);
        if (!local) { setError(true); setLoading(false); return; }

        const lv = (JSON.parse(localStorage.getItem("petto_vaccinations") || "[]") as Array<Record<string, string>>)
          .filter(v => v.petId === petId);
        const lm = (JSON.parse(localStorage.getItem("petto_medications") || "[]") as Array<Record<string, string | boolean>>)
          .filter(m => m.petId === petId && m.isActive);

        setPet({
          id: petId, tagActive: true,
          name: local.name, species: local.species, breed: local.breed || null,
          sex: local.sex, birthDate: local.birthDate || null,
          weight: local.weight ? Number(local.weight) : null,
          color: local.color || null, photoUrl: local.photoUrl || null,
          microchipId: local.microchip || null,
          allergies: local.allergies || null,
          conditions: local.conditions || null,
          chronicConditions: local.chronicConditions || null,
          surgeries: local.previousSurgeries || null,
          isLost: false, emergencyNote: null,
          lastSeenLat: null, lastSeenLng: null, lastSeenAt: null,
          tutorName: local.tutorName || null, contactPhone: local.tutorPhone || null,
          vetName: local.vetName || null, vetPhone: local.vetPhone || null,
          vaccinations: lv.map(v => ({ vaccine: v.vaccine, date: v.date, nextDue: v.nextDue ?? null, vetName: v.vetName ?? null })),
          medications: lm.map(m => ({ name: m.name as string, dosage: (m.dosage as string) || null, frequency: (m.frequency as string) || null, reason: (m.reason as string) || null })),
          surgeryEvents: [],
        });
      } catch { setError(true); }

      setLoading(false);
    }

    load();
  }, [petId]);

  /* ── Loading ─────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <div style={{ width: 40, height: 40, border: "3px solid rgba(13,148,136,0.3)", borderTopColor: "#0D9488", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", margin: 0 }}>Carregando prontuário…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  /* ── Tag revoked ─────────────────────────────────────────────── */
  if (revoked) {
    return (
      <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 28, gap: 20, fontFamily: "'Barlow','Segoe UI',sans-serif" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(239,68,68,0.1)", border: "2px solid rgba(239,68,68,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Shield size={32} style={{ color: "#ef4444" }} />
        </div>
        <h1 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: 700, margin: 0, textAlign: "center" }}>Tag desvinculada</h1>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.85rem", textAlign: "center", maxWidth: 300, margin: 0, lineHeight: 1.6 }}>
          Esta tag NFC foi desativada pelo tutor. Pode ter sido substituída ou o pet não usa mais esta identificação.
        </p>
        <a href="/" style={{ color: "#0D9488", fontSize: "0.82rem", textDecoration: "none", borderBottom: "1px solid rgba(13,148,136,0.3)", paddingBottom: 2 }}>
          Ir para o Petto
        </a>
      </div>
    );
  }

  /* ── Not found ───────────────────────────────────────────────── */
  if (error || !pet) {
    return (
      <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 28, gap: 16, fontFamily: "'Barlow','Segoe UI',sans-serif" }}>
        <span style={{ fontSize: 56 }}>🐾</span>
        <h1 style={{ color: "#fff", fontSize: "1.2rem", fontWeight: 700, margin: 0 }}>Pet não encontrado</h1>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", textAlign: "center", maxWidth: 280, margin: 0, lineHeight: 1.6 }}>
          Esta tag pode estar desatualizada ou o pet foi removido do sistema.
        </p>
        <a href="/" style={{ color: "#0D9488", fontSize: "0.8rem", textDecoration: "none" }}>Ir para o Petto</a>
      </div>
    );
  }

  const hasAlerts = pet.allergies || pet.conditions || pet.chronicConditions;
  const activeMeds = pet.medications;
  const hasHealthData = pet.vaccinations.length > 0 || activeMeds.length > 0 || pet.surgeryEvents.length > 0 || pet.surgeries;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", fontFamily: "'Barlow','Segoe UI',sans-serif", color: "#fff" }}>

      {/* ── LOST banner ─────────────────────────────────────────── */}
      {pet.isLost && (
        <div style={{ background: "linear-gradient(135deg,#dc2626,#b91c1c)", padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <AlertTriangle size={18} style={{ color: "#fef2f2", flexShrink: 0 }} />
          <span style={{ color: "#fef2f2", fontWeight: 700, fontSize: "0.95rem", letterSpacing: "0.03em" }}>
            🚨 ESTE PET ESTÁ DESAPARECIDO
          </span>
        </div>
      )}

      {/* ── Hero ────────────────────────────────────────────────── */}
      <div style={{
        background: pet.isLost
          ? "linear-gradient(135deg,#7f1d1d,#991b1b)"
          : "linear-gradient(135deg,#0D9488,#0891B2)",
        padding: "32px 20px 28px",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      }}>
        {/* Avatar */}
        <div style={{
          width: 100, height: 100, borderRadius: "50%",
          background: "rgba(255,255,255,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 46, border: "3px solid rgba(255,255,255,0.3)",
          overflow: "hidden", flexShrink: 0,
        }}>
          {pet.photoUrl
            ? /* eslint-disable-next-line @next/next/no-img-element */
              <img src={pet.photoUrl} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : speciesEmoji(pet.species)}
        </div>

        {/* Name + breed + age */}
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: 0, color: "#fff", lineHeight: 1.1 }}>{pet.name}</h1>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.9rem", margin: "5px 0 0", lineHeight: 1.4 }}>
            {[pet.breed, pet.sex === "MALE" ? "Macho" : pet.sex === "FEMALE" ? "Fêmea" : null, calcAge(pet.birthDate)]
              .filter(Boolean).join(" · ")}
          </p>
        </div>

        {/* Last seen link */}
        {pet.isLost && pet.lastSeenLat && pet.lastSeenLng && (
          <a
            href={`https://maps.google.com/?q=${pet.lastSeenLat},${pet.lastSeenLng}`}
            target="_blank" rel="noopener noreferrer"
            style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "7px 14px", fontSize: "0.78rem", color: "#fff", textDecoration: "none" }}
          >
            <MapPin size={12} />
            Último local visto{pet.lastSeenAt ? ` — ${fmt(pet.lastSeenAt)}` : ""}
            <ExternalLink size={11} />
          </a>
        )}

        {/* Emergency note */}
        {pet.emergencyNote && (
          <p style={{ background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "9px 14px", fontSize: "0.82rem", color: "rgba(255,255,255,0.9)", textAlign: "center", maxWidth: 320, margin: 0, lineHeight: 1.5 }}>
            {pet.emergencyNote}
          </p>
        )}

        {/* Petto badge */}
        <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "5px 14px", fontSize: "0.72rem", color: "rgba(255,255,255,0.9)", letterSpacing: "0.08em" }}>
          🐾 Prontuário Petto
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────── */}
      <div style={{ padding: "16px 16px 40px", display: "flex", flexDirection: "column", gap: 12, maxWidth: 500, margin: "0 auto" }}>

        {/* ── ALERTA MÉDICO ────────────────────────────────────── */}
        {hasAlerts && (
          <div style={{ background: "#7f1d1d", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 16, padding: "14px 16px", display: "flex", gap: 10 }}>
            <AlertTriangle size={18} style={{ color: "#fca5a5", flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ color: "#fca5a5", fontWeight: 700, fontSize: "0.82rem", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                ⚠️ Atenção Médica
              </p>
              {pet.allergies && (
                <div style={{ marginBottom: 5 }}>
                  <span style={{ color: "rgba(252,165,165,0.7)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Alergias</span>
                  <p style={{ color: "#fecaca", fontSize: "0.82rem", margin: "2px 0 0", lineHeight: 1.5 }}>{pet.allergies}</p>
                </div>
              )}
              {pet.conditions && (
                <div style={{ marginBottom: 5 }}>
                  <span style={{ color: "rgba(252,165,165,0.7)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Condições</span>
                  <p style={{ color: "#fecaca", fontSize: "0.82rem", margin: "2px 0 0", lineHeight: 1.5 }}>{pet.conditions}</p>
                </div>
              )}
              {pet.chronicConditions && (
                <div>
                  <span style={{ color: "rgba(252,165,165,0.7)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Crônico</span>
                  <p style={{ color: "#fecaca", fontSize: "0.82rem", margin: "2px 0 0", lineHeight: 1.5 }}>{pet.chronicConditions}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── IDENTIFICAÇÃO ───────────────────────────────────── */}
        <Section title="Identificação" icon={<Heart size={14} />} color="#0D9488" bg="rgba(13,148,136,0.06)" border="rgba(13,148,136,0.18)">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, paddingTop: 2 }}>
            {[
              { label: "Espécie",   value: pet.species },
              { label: "Raça",      value: pet.breed || "—" },
              { label: "Idade",     value: calcAge(pet.birthDate) },
              { label: "Peso",      value: pet.weight != null ? `${pet.weight} kg` : "—" },
              { label: "Cor",       value: pet.color || "—" },
              { label: "Microchip", value: pet.microchipId || "—" },
            ].map(item => (
              <div key={item.label}>
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.63rem", textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: 2 }}>
                  {item.label}
                </span>
                <span style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 500, lineHeight: 1.3 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* ── PRONTUÁRIO ESSENCIAL ────────────────────────────── */}
        {hasHealthData && (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden" }}>
            {/* Section header */}
            <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
              <Info size={15} style={{ color: "#60a5fa" }} />
              <span style={{ color: "#60a5fa", fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Prontuário Essencial
              </span>
            </div>

            <div style={{ padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Medicamentos ativos */}
              {activeMeds.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                    <Pill size={13} style={{ color: "#a855f7" }} />
                    <span style={{ color: "#a855f7", fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Medicamentos em uso
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    {activeMeds.map((m, i) => (
                      <div key={i} style={{ padding: "9px 12px", background: "rgba(168,85,247,0.07)", border: "1px solid rgba(168,85,247,0.15)", borderRadius: 10 }}>
                        <p style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 600, margin: 0 }}>{m.name}</p>
                        {(m.dosage || m.frequency) && (
                          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", margin: "3px 0 0" }}>
                            {[m.dosage, m.frequency].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        {m.reason && (
                          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", margin: "2px 0 0" }}>{m.reason}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vacinas */}
              {pet.vaccinations.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                    <Syringe size={13} style={{ color: "#4ade80" }} />
                    <span style={{ color: "#4ade80", fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Vacinas
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {pet.vaccinations.slice(0, 5).map((v, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "7px 10px", background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.12)", borderRadius: 8, gap: 8 }}>
                        <span style={{ color: "#fff", fontSize: "0.78rem", fontWeight: 500 }}>{v.vaccine}</span>
                        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.7rem", flexShrink: 0 }}>
                          {v.nextDue
                            ? `próx: ${new Date(v.nextDue).toLocaleDateString("pt-BR")}`
                            : new Date(v.date).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cirurgias anteriores (texto livre) */}
              {pet.surgeries && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                    <Scissors size={13} style={{ color: "#f59e0b" }} />
                    <span style={{ color: "#f59e0b", fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Cirurgias anteriores
                    </span>
                  </div>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem", margin: 0, lineHeight: 1.5, padding: "9px 12px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)", borderRadius: 10 }}>
                    {pet.surgeries}
                  </p>
                </div>
              )}

              {/* Cirurgias do HealthEvent */}
              {pet.surgeryEvents.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                    <Activity size={13} style={{ color: "#f59e0b" }} />
                    <span style={{ color: "#f59e0b", fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Histórico cirúrgico
                    </span>
                  </div>
                  {pet.surgeryEvents.map((e, i) => (
                    <div key={i} style={{ padding: "9px 12px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.12)", borderRadius: 10, marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <p style={{ color: "#fff", fontSize: "0.8rem", fontWeight: 600, margin: 0 }}>{e.title}</p>
                        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.7rem", flexShrink: 0 }}>{fmt(e.date)}</span>
                      </div>
                      {e.description && <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", margin: "4px 0 0", lineHeight: 1.5 }}>{e.description}</p>}
                      {(e.vetName || e.clinicName) && (
                        <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.7rem", margin: "3px 0 0" }}>
                          {[e.vetName, e.clinicName].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CONTATO ─────────────────────────────────────────── */}
        {(pet.contactPhone || pet.vetPhone) && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0, paddingLeft: 2 }}>
              Contato
            </p>
            {pet.contactPhone && (
              <a
                href={`tel:${pet.contactPhone}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "15px 20px", borderRadius: 14, background: "#0D9488", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}
              >
                <Phone size={18} />
                Ligar para o Tutor{pet.tutorName ? ` — ${pet.tutorName}` : ""}
              </a>
            )}
            {pet.vetPhone && (
              <a
                href={`tel:${pet.vetPhone}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "15px 20px", borderRadius: 14, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}
              >
                <Phone size={18} />
                Ligar para o Veterinário{pet.vetName ? ` — ${pet.vetName}` : ""}
              </a>
            )}
          </div>
        )}

        {/* ── EMERGÊNCIA ─────────────────────────────────────── */}
        <a
          href="tel:192"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "15px 20px", borderRadius: 14, background: "linear-gradient(135deg,#dc2626,#b91c1c)", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}
        >
          <AlertTriangle size={18} />
          EMERGÊNCIA — Clínica Veterinária 24h
        </a>

        {/* ── Rodapé ──────────────────────────────────────────── */}
        <div style={{ textAlign: "center", paddingTop: 8 }}>
          <p style={{ color: "rgba(255,255,255,0.15)", fontSize: "0.65rem", margin: 0 }}>
            🐾 Prontuário gerado pelo Petto · petto.app
          </p>
        </div>
      </div>
    </div>
  );
}
