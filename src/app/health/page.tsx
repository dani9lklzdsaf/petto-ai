/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import AIChatPanel from "@/components/ai/AIChatPanel";
import { buildRichPetContext, buildApiContext } from "@/lib/pet-context";
import {
  Plus, X, Trash2, Syringe, Pill, Stethoscope,
  FileText, Weight, AlertCircle, ChevronDown, ChevronUp,
  Calendar, Activity, TrendingUp
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   TYPES
───────────────────────────────────────────────────────────── */
type EventType = "CONSULTATION" | "VACCINATION" | "MEDICATION_START" | "EXAM" | "SURGERY" | "DENTAL" | "OTHER";

interface HealthEvent {
  id: string; petId: string; type: EventType; title: string; date: string;
  vetName: string; clinicName: string; description: string; notes: string;
}
interface Vaccination {
  id: string; petId: string; vaccine: string; date: string; nextDue: string;
  vetName: string; lot: string; notes: string;
}
interface Medication {
  id: string; petId: string; name: string; dosage: string; frequency: string;
  startDate: string; endDate: string; reason: string; isActive: boolean;
}
interface WeightEntry { id: string; petId: string; weight: string; date: string; note: string; }
interface BloodMarker {
  id: string; name: string; value: string; unit: string;
  refLow: string; refHigh: string; collectionDate: string; notes: string;
}
interface BloodTestRecord {
  id: string; petId: string; title: string; date: string; lab: string; markers: BloodMarker[];
}

/* ─────────────────────────────────────────────────────────────
   SEED DATA  (preserved exactly from original)
───────────────────────────────────────────────────────────── */
const PETS_DEFAULT = [
  { id: "1", name: "Luna" }, { id: "2", name: "Thor" },
  { id: "3", name: "Mel" },  { id: "4", name: "Simba" },
];

const SEED_EVENTS: HealthEvent[] = [
  { id: "e1", petId: "1", type: "CONSULTATION", title: "Annual Checkup", date: "2026-06-10", vetName: "Dr. Ana Lima", clinicName: "Clínica VetCare", description: "Routine annual examination. All parameters normal.", notes: "Next visit in 12 months." },
  { id: "e2", petId: "1", type: "VACCINATION",  title: "V8 Booster",    date: "2026-06-10", vetName: "Dr. Ana Lima", clinicName: "Clínica VetCare", description: "Octuple vaccine administered.", notes: "" },
  { id: "e3", petId: "1", type: "EXAM",          title: "Blood Panel",   date: "2026-05-20", vetName: "Dr. Ana Lima", clinicName: "Clínica VetCare", description: "Full blood count and biochemistry. Slight elevation in ALT.", notes: "Recheck in 60 days." },
  { id: "e4", petId: "2", type: "CONSULTATION", title: "Ear Infection Follow-up", date: "2026-07-01", vetName: "Dr. Carlos Mota", clinicName: "Hospital Vet Sul", description: "Ear infection resolving well after antibiotic treatment.", notes: "Continue otic drops 7 more days." },
  { id: "e5", petId: "2", type: "MEDICATION_START", title: "Started Heartguard Plus", date: "2026-06-01", vetName: "Dr. Carlos Mota", clinicName: "Hospital Vet Sul", description: "Monthly heartworm prevention started.", notes: "" },
  { id: "e6", petId: "3", type: "CONSULTATION", title: "Rhinitis Management", date: "2026-07-05", vetName: "Dr. Fátima Silva", clinicName: "Clínica FelliVet", description: "Chronic rhinitis monitoring. Mild nasal discharge persisting.", notes: "Antihistamine prescription renewed." },
  { id: "e7", petId: "4", type: "DENTAL",       title: "Dental Cleaning", date: "2026-04-15", vetName: "Dr. Fátima Silva", clinicName: "Clínica FelliVet", description: "Professional dental scaling under sedation. Grade 2 dental disease noted.", notes: "Daily dental gel recommended." },
];

const SEED_VACCINATIONS: Vaccination[] = [
  { id: "v1", petId: "1", vaccine: "V8 (Octuple)",       date: "2026-06-10", nextDue: "2027-06-10", vetName: "Dr. Ana Lima",    lot: "VX2026-4481", notes: "" },
  { id: "v2", petId: "1", vaccine: "Rabies",             date: "2026-01-15", nextDue: "2027-01-15", vetName: "Dr. Ana Lima",    lot: "RA2026-0012", notes: "" },
  { id: "v3", petId: "1", vaccine: "Bordetella",         date: "2025-08-20", nextDue: "2026-08-20", vetName: "Dr. Ana Lima",    lot: "BD2025-8810", notes: "" },
  { id: "v4", petId: "2", vaccine: "V10 (Decuple)",      date: "2026-05-15", nextDue: "2027-05-15", vetName: "Dr. Carlos Mota", lot: "VX2026-2201", notes: "" },
  { id: "v5", petId: "2", vaccine: "Rabies",             date: "2026-05-15", nextDue: "2027-05-15", vetName: "Dr. Carlos Mota", lot: "RA2026-1133", notes: "" },
  { id: "v6", petId: "3", vaccine: "Feline Triple (FeLV/FIV)", date: "2026-03-10", nextDue: "2027-03-10", vetName: "Dr. Fátima Silva", lot: "FT2026-0055", notes: "" },
  { id: "v7", petId: "4", vaccine: "Feline Triple (FeLV/FIV)", date: "2025-11-20", nextDue: "2026-11-20", vetName: "Dr. Fátima Silva", lot: "FT2025-7721", notes: "" },
  { id: "v8", petId: "4", vaccine: "Rabies (Feline)",   date: "2025-11-20", nextDue: "2026-11-20", vetName: "Dr. Fátima Silva", lot: "RA2025-5599", notes: "" },
];

const SEED_MEDICATIONS: Medication[] = [
  { id: "m1", petId: "1", name: "Fish Oil Supplement",   dosage: "1 capsule",         frequency: "Once daily",          startDate: "2026-01-01", endDate: "", reason: "Joint support — hip dysplasia",  isActive: true  },
  { id: "m2", petId: "2", name: "Heartguard Plus",        dosage: "1 chewable tablet", frequency: "Once monthly",         startDate: "2026-06-01", endDate: "", reason: "Heartworm prevention",           isActive: true  },
  { id: "m3", petId: "2", name: "Otomax Ear Drops",       dosage: "4 drops per ear",   frequency: "Twice daily",          startDate: "2026-06-25", endDate: "2026-07-08", reason: "Otitis externa", isActive: false },
  { id: "m4", petId: "3", name: "Loratadine 5mg",         dosage: "½ tablet",          frequency: "Once daily as needed", startDate: "2026-03-01", endDate: "", reason: "Chronic rhinitis / allergies",   isActive: true  },
  { id: "m5", petId: "4", name: "Dental Gel (enzymatic)", dosage: "Pea-sized amount",  frequency: "Once daily",           startDate: "2026-04-16", endDate: "", reason: "Dental disease management",      isActive: true  },
];

const SEED_WEIGHTS: WeightEntry[] = [
  { id: "w1",  petId: "1", weight: "26.5", date: "2025-12-01", note: "" },
  { id: "w2",  petId: "1", weight: "27.2", date: "2026-02-15", note: "" },
  { id: "w3",  petId: "1", weight: "27.8", date: "2026-04-10", note: "" },
  { id: "w4",  petId: "1", weight: "28.0", date: "2026-06-10", note: "Stable" },
  { id: "w5",  petId: "2", weight: "32.1", date: "2025-12-01", note: "" },
  { id: "w6",  petId: "2", weight: "33.4", date: "2026-03-01", note: "" },
  { id: "w7",  petId: "2", weight: "34.0", date: "2026-06-01", note: "" },
  { id: "w8",  petId: "3", weight: "4.0",  date: "2025-12-01", note: "" },
  { id: "w9",  petId: "3", weight: "4.1",  date: "2026-03-10", note: "" },
  { id: "w10", petId: "3", weight: "4.2",  date: "2026-07-05", note: "" },
  { id: "w11", petId: "4", weight: "7.5",  date: "2025-11-01", note: "" },
  { id: "w12", petId: "4", weight: "7.7",  date: "2026-02-01", note: "" },
  { id: "w13", petId: "4", weight: "7.8",  date: "2026-05-15", note: "" },
];

const SEED_BLOODTESTS: BloodTestRecord[] = [
  {
    id: "bt1", petId: "1", title: "Annual Blood Panel", date: "2026-05-20", lab: "VetLab Diagnósticos",
    markers: [
      { id: "bm1",  name: "RBC (Red Blood Cells)", value: "6.8",  unit: "M/μL",  refLow: "5.5", refHigh: "8.5",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm2",  name: "Hemoglobin (HGB)",      value: "16.2", unit: "g/dL",  refLow: "12.0",refHigh: "18.0", collectionDate: "2026-05-20", notes: "" },
      { id: "bm3",  name: "Hematocrit (HCT)",      value: "48",   unit: "%",     refLow: "37",  refHigh: "55",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm4",  name: "MCV",                   value: "70",   unit: "fL",    refLow: "60",  refHigh: "77",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm5",  name: "WBC (White Blood Cells)",value: "9.2", unit: "K/μL",  refLow: "6.0", refHigh: "17.0", collectionDate: "2026-05-20", notes: "" },
      { id: "bm6",  name: "Neutrophils",            value: "72",   unit: "%",     refLow: "60",  refHigh: "80",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm7",  name: "Lymphocytes",            value: "21",   unit: "%",     refLow: "12",  refHigh: "30",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm8",  name: "Platelets",              value: "310",  unit: "K/μL",  refLow: "200", refHigh: "500",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm9",  name: "ALT",                    value: "68",   unit: "U/L",   refLow: "10",  refHigh: "60",   collectionDate: "2026-05-20", notes: "Slightly elevated — recheck in 60 days." },
      { id: "bm10", name: "AST",                    value: "38",   unit: "U/L",   refLow: "15",  refHigh: "52",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm11", name: "ALP",                    value: "52",   unit: "U/L",   refLow: "23",  refHigh: "212",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm12", name: "Creatinine",             value: "0.9",  unit: "mg/dL", refLow: "0.5", refHigh: "1.5",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm13", name: "BUN (Urea)",             value: "18",   unit: "mg/dL", refLow: "7",   refHigh: "27",   collectionDate: "2026-05-20", notes: "" },
      { id: "bm14", name: "Glucose",                value: "95",   unit: "mg/dL", refLow: "70",  refHigh: "138",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm15", name: "Total Protein",          value: "7.2",  unit: "g/dL",  refLow: "5.4", refHigh: "8.2",  collectionDate: "2026-05-20", notes: "" },
      { id: "bm16", name: "Albumin",                value: "3.4",  unit: "g/dL",  refLow: "2.7", refHigh: "4.4",  collectionDate: "2026-05-20", notes: "" },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────
   MARKER KNOWLEDGE
───────────────────────────────────────────────────────────── */
const MARKER_DESCRIPTIONS: Record<string, { what: string; category: string }> = {
  "RBC (Red Blood Cells)":    { what: "Red blood cell count — oxygen transport.", category: "CBC" },
  "Hemoglobin (HGB)":         { what: "Oxygen-carrying protein in red blood cells.", category: "CBC" },
  "Hematocrit (HCT)":         { what: "Percentage of blood volume occupied by red cells.", category: "CBC" },
  "MCV":                      { what: "Average red blood cell size.", category: "CBC" },
  "WBC (White Blood Cells)":  { what: "Total immune cell count.", category: "CBC" },
  "Neutrophils":              { what: "First-line immune cells.", category: "CBC" },
  "Lymphocytes":              { what: "Immune cells for antibody production.", category: "CBC" },
  "Monocytes":                { what: "Immune cells that mature into macrophages.", category: "CBC" },
  "Eosinophils":              { what: "Cells linked to allergic and parasitic responses.", category: "CBC" },
  "Platelets":                { what: "Cell fragments essential for blood clotting.", category: "CBC" },
  "ALT":                      { what: "Liver cell enzyme; may rise with liver injury.", category: "Liver" },
  "AST":                      { what: "Liver and muscle enzyme.", category: "Liver" },
  "ALP":                      { what: "Liver, bone and tissue enzyme.", category: "Liver" },
  "GGT":                      { what: "Liver and bile duct enzyme.", category: "Liver" },
  "Bilirubin":                { what: "Hemoglobin breakdown product processed by liver.", category: "Liver" },
  "Total Protein":            { what: "Combined albumin and globulin measurement.", category: "Proteins" },
  "Albumin":                  { what: "Main liver protein; important for fluid balance.", category: "Proteins" },
  "Creatinine":               { what: "Kidney-filtered waste product.", category: "Kidney" },
  "BUN (Urea)":               { what: "Nitrogen waste filtered by kidneys.", category: "Kidney" },
  "Glucose":                  { what: "Blood sugar level.", category: "Metabolic" },
  "Cholesterol":              { what: "Blood lipid marker.", category: "Metabolic" },
  "Triglycerides":            { what: "Blood fat marker.", category: "Metabolic" },
  "Calcium":                  { what: "Bone, nerve and muscle mineral.", category: "Metabolic" },
  "Sodium":                   { what: "Fluid balance electrolyte.", category: "Electrolytes" },
  "Potassium":                { what: "Heart and muscle electrolyte.", category: "Electrolytes" },
  "Chloride":                 { what: "Fluid balance electrolyte.", category: "Electrolytes" },
};

function getMarkerStatus(m: BloodMarker): "normal" | "high" | "low" | "unknown" {
  const v = parseFloat(m.value), lo = parseFloat(m.refLow), hi = parseFloat(m.refHigh);
  if (isNaN(v) || isNaN(lo) || isNaN(hi)) return "unknown";
  if (v < lo) return "low";
  if (v > hi) return "high";
  return "normal";
}

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */
function fmtDate(d: string) {
  if (!d) return "—";
  return new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}
function isPast(d: string) { return d ? new Date(d) < new Date() : false; }
function isSoon(d: string) {
  if (!d) return false;
  const diff = new Date(d).getTime() - Date.now();
  return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
}

const EVENT_COLOR: Record<EventType, string> = {
  CONSULTATION: "#3b82f6", VACCINATION: "#22c55e", MEDICATION_START: "#a855f7",
  EXAM: "#f59e0b", SURGERY: "#ef4444", DENTAL: "#06b6d4", OTHER: "#6b7280",
};
const EVENT_LABEL: Record<EventType, string> = {
  CONSULTATION: "Consulta", VACCINATION: "Vacinação", MEDICATION_START: "Medicamento",
  EXAM: "Exame", SURGERY: "Cirurgia", DENTAL: "Dental", OTHER: "Outro",
};
const EVENT_ICON: Record<EventType, React.ElementType> = {
  CONSULTATION: Stethoscope, VACCINATION: Syringe, MEDICATION_START: Pill,
  EXAM: FileText, SURGERY: Activity, DENTAL: Activity, OTHER: AlertCircle,
};

/* ─────────────────────────────────────────────────────────────
   WEIGHT CHART  (SVG, inline — no external deps)
───────────────────────────────────────────────────────────── */
function WeightChart({ entries }: { entries: WeightEntry[] }) {
  if (entries.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center h-24 gap-2">
        <TrendingUp size={20} style={{ color: "rgba(255,255,255,0.2)" }} />
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Add at least 2 entries to see the chart</p>
      </div>
    );
  }
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const vals   = sorted.map(e => parseFloat(e.weight));
  const lo     = Math.min(...vals) * 0.97;
  const hi     = Math.max(...vals) * 1.02;
  const W = 420, H = 90;
  const px = (i: number) => (i / (sorted.length - 1)) * (W - 40) + 20;
  const py = (v: number) => H - 16 - ((v - lo) / (hi - lo)) * (H - 32);
  const pathD = sorted.map((_, i) => `${i === 0 ? "M" : "L"} ${px(i)} ${py(vals[i])}`).join(" ");
  const fillD = `${pathD} L ${px(sorted.length - 1)} ${H} L ${px(0)} ${H} Z`;
  return (
    <div style={{ overflowX: "auto" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 240, height: H }}>
        <defs>
          <linearGradient id="hgrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillD} fill="url(#hgrad)" />
        <path d={pathD} fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {sorted.map((e, i) => (
          <g key={e.id}>
            <circle cx={px(i)} cy={py(vals[i])} r="3" fill="#3b82f6" />
            <text x={px(i)} y={H - 2} textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.35)">
              {new Date(e.date + "T12:00:00").toLocaleDateString("en-US", { month: "short" })}
            </text>
            <text x={px(i)} y={py(vals[i]) - 7} textAnchor="middle" fontSize="7.5" fill="#3b82f6" fontWeight="600">
              {e.weight}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MARKER ROW  (expandable blood test parameter)
───────────────────────────────────────────────────────────── */
function MarkerRow({ m }: { m: BloodMarker }) {
  const [open, setOpen] = useState(false);
  const status = getMarkerStatus(m);
  const desc   = MARKER_DESCRIPTIONS[m.name];
  const pct    = (() => {
    const v = parseFloat(m.value), lo = parseFloat(m.refLow), hi = parseFloat(m.refHigh);
    if (isNaN(v) || isNaN(lo) || isNaN(hi) || hi === lo) return 50;
    return Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
  })();
  const barColor = status === "normal" ? "#22c55e" : status === "high" ? "#ef4444" : "#f59e0b";
  const statusLabel = status === "normal" ? "Normal" : status === "high" ? "Above ref." : status === "low" ? "Below ref." : "—";
  const badgeStyle: React.CSSProperties =
    status === "normal" ? { background: "rgba(34,197,94,0.1)", color: "#22c55e" } :
    status === "high"   ? { background: "rgba(239,68,68,0.1)",  color: "#ef4444" } :
    status === "low"    ? { background: "rgba(245,158,11,0.1)", color: "#f59e0b" } :
                          { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" };

  return (
    <div style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 0", textAlign: "left", background: "none", border: "none", cursor: "pointer" }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ color: "#fff", fontSize: "0.8rem", fontWeight: 500 }}>{m.name}</span>
            {desc && <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{desc.category}</span>}
          </div>
          {m.refLow && m.refHigh && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
              <div style={{ width: 72, height: 3, borderRadius: 9999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: barColor, borderRadius: 9999 }} />
              </div>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>{m.value} {m.unit}</span>
              <span style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.65rem" }}>ref {m.refLow}–{m.refHigh}</span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span style={{ ...badgeStyle, padding: "2px 8px", borderRadius: 9999, fontSize: "0.72rem", fontWeight: 500 }}>{statusLabel}</span>
          {open ? <ChevronUp size={13} style={{ color: "rgba(255,255,255,0.3)" }} /> : <ChevronDown size={13} style={{ color: "rgba(255,255,255,0.3)" }} />}
        </div>
      </button>
      {open && (
        <div style={{ padding: "0 0 12px", display: "flex", flexDirection: "column", gap: 6 }}>
          {desc && <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem", lineHeight: 1.5 }}>{desc.what}</p>}
          {m.notes && <p style={{ color: "#f59e0b", fontSize: "0.72rem", fontStyle: "italic" }}>Note: {m.notes}</p>}
          {status !== "normal" && (
            <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.15)", borderRadius: 8, padding: "8px 10px" }}>
              <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.72rem", lineHeight: 1.5 }}>
                This value is {status === "high" ? "above" : "below"} the reference range from this laboratory.
                Reference intervals vary by species, age, sex and method. Discuss with your veterinarian.
              </p>
            </div>
          )}
          <p style={{ color: "rgba(255,255,255,0.28)", fontSize: "0.68rem", lineHeight: 1.5 }}>
            Laboratory results require clinical context. No single value is diagnostic in isolation.
          </p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SHARED MODAL
───────────────────────────────────────────────────────────── */
function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.78)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, width: "100%", maxWidth: wide ? 680 : 540, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <h2 style={{ color: "#fff", fontSize: "0.95rem", fontWeight: 600, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 9999, border: "none", background: "rgba(255,255,255,0.06)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} style={{ color: "rgba(255,255,255,0.5)" }} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SECTION LABEL  (reusable uppercase label)
───────────────────────────────────────────────────────────── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.65rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
      {children}
    </p>
  );
}

/* ─────────────────────────────────────────────────────────────
   OVERVIEW CARD  (compact status pill)
───────────────────────────────────────────────────────────── */
interface OverviewCardProps {
  icon: React.ReactNode; label: string; value: string; accent: string; onClick?: () => void;
}
function OverviewCard({ icon, label, value, accent, onClick }: OverviewCardProps) {
  return (
    <button
      onClick={onClick}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "14px 16px", textAlign: "left", cursor: onClick ? "pointer" : "default", transition: "background 0.15s", width: "100%" }}
      onMouseEnter={e => { if (onClick) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; }}
      onMouseLeave={e => { if (onClick) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.03)"; }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8, color: accent }}>{icon}</div>
      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>{value}</div>
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────
   FORM FIELD WRAPPERS
───────────────────────────────────────────────────────────── */
const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, padding: "9px 12px", fontSize: "0.85rem", color: "#fff",
  width: "100%", outline: "none", fontFamily: "inherit",
};
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: "pointer" };
const labelStyle: React.CSSProperties = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", fontWeight: 500, display: "block", marginBottom: 5 };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label style={labelStyle}>{label}</label>{children}</div>;
}

/* ─────────────────────────────────────────────────────────────
   AI SPECIALIST CARD  (compact grid card)
───────────────────────────────────────────────────────────── */
interface AISpecialistCardProps {
  specialty: string;
  emoji: string;
  label: string;
  description: string;
  accentColor: string;
  pet: any;
  onOpen: () => void;
}
function AISpecialistCard({ emoji, label, description, accentColor, onOpen }: AISpecialistCardProps) {
  return (
    <button
      onClick={onOpen}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px", textAlign: "left", cursor: "pointer", transition: "all 0.15s", width: "100%" }}
      onMouseEnter={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "rgba(255,255,255,0.06)"; b.style.borderColor = `${accentColor}30`; }}
      onMouseLeave={e => { const b = e.currentTarget as HTMLButtonElement; b.style.background = "rgba(255,255,255,0.03)"; b.style.borderColor = "rgba(255,255,255,0.07)"; }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ fontSize: 20, lineHeight: 1, flexShrink: 0 }}>{emoji}</div>
        <div style={{ width: 20, height: 20, borderRadius: 9999, background: `${accentColor}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <ChevronDown size={11} style={{ color: accentColor }} />
        </div>
      </div>
      <div style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 600, marginTop: 10, marginBottom: 4 }}>{label}</div>
      <div style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.72rem", lineHeight: 1.5 }}>{description}</div>
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────
   AI SPECIALIST DRAWER  (full-screen chat for one specialist)
───────────────────────────────────────────────────────────── */
function AISpecialistDrawer({ specialty, emoji, label, pet, onClose }: {
  specialty: string; emoji: string; label: string; pet: any; onClose: () => void;
}) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#050505", zIndex: 200, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
        <span style={{ fontSize: 20 }}>{emoji}</span>
        <div style={{ flex: 1 }}>
          <div style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 600 }}>{label}</div>
          {pet?.name && <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem" }}>{pet.name} · {pet.species}</div>}
        </div>
        <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 9999, border: "none", background: "rgba(255,255,255,0.06)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <X size={15} style={{ color: "rgba(255,255,255,0.5)" }} />
        </button>
      </div>
      {/* Chat panel */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <AIChatPanel specialty={specialty as any} petId={pet?.petId} pet={pet} defaultExpanded storageKey={`petto_ai_${specialty}_${pet?.petId || "default"}`} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SPECIALISTS CONFIG
───────────────────────────────────────────────────────────── */
const SPECIALISTS_GRID = [
  { specialty: "general_health",  emoji: "🩺", label: "Saúde Geral",        description: "Sintomas, histórico clínico e análise integrada.", color: "#3b82f6" },
  { specialty: "oral_health",     emoji: "🦷", label: "Saúde Oral",         description: "Dentes, gengivas e alterações orais visíveis.", color: "#22c55e" },
  { specialty: "dermatology",     emoji: "🐾", label: "Dermatologia",       description: "Irritações, queda de pelo e alterações cutâneas.", color: "#f59e0b" },
  { specialty: "ophthalmology",   emoji: "👁️", label: "Oftalmologia",       description: "Vermelhidão, secreção e alterações oculares.", color: "#3b82f6" },
  { specialty: "otology",         emoji: "👂", label: "Otologia",           description: "Secreção, vermelhidão e sintomas auriculares.", color: "#ec4899" },
  { specialty: "paws_nails",      emoji: "🐾", label: "Patas e Unhas",     description: "Coxins, unhas e alterações nas patas.", color: "#a855f7" },
  { specialty: "mobility",        emoji: "🏃", label: "Mobilidade",        description: "Marcha, postura e alterações de movimento.", color: "#f97316" },
  { specialty: "reproductive",    emoji: "🌸", label: "Saúde Reprodutiva", description: "Status reprodutivo e histórico.", color: "#ec4899" },
  { specialty: "nutrition",       emoji: "🍎", label: "Nutrição",          description: "Dieta, segurança alimentar e alimentação.", color: "#22c55e" },
  { specialty: "weight_condition",emoji: "⚖️", label: "Peso e Condição",   description: "Condição corporal e tendência de peso.", color: "#f59e0b" },
  { specialty: "vaccination",     emoji: "💉", label: "Vacinação",         description: "Registros vacinas e calendário preventivo.", color: "#3b82f6" },
  { specialty: "documents",       emoji: "📄", label: "Laudos e Exames",   description: "Hemogramas, laudos e interpretação de resultados.", color: "#6b7280" },
];

/* ─────────────────────────────────────────────────────────────
   PAGE COMPONENT
───────────────────────────────────────────────────────────── */
export default function HealthPage() {
  /* State */
  const [activePetId, setActivePetId] = useState("1");
  const [tab, setTab] = useState<"overview" | "records" | "bloodwork" | "vaccines" | "medications" | "weight" | "ai">("overview");
  const [pets]        = useState(PETS_DEFAULT);

  const [events,       setEvents]       = useState<HealthEvent[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [medications,  setMedications]  = useState<Medication[]>([]);
  const [weights,      setWeights]      = useState<WeightEntry[]>([]);
  const [bloodTests,   setBloodTests]   = useState<BloodTestRecord[]>([]);

  /* AI specialist drawer */
  const [openSpecialty, setOpenSpecialty] = useState<{ specialty: string; emoji: string; label: string } | null>(null);

  /* Modal visibility */
  const [showAddEvent,  setShowAddEvent]  = useState(false);
  const [showAddVax,    setShowAddVax]    = useState(false);
  const [showAddMed,    setShowAddMed]    = useState(false);
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [showAddBlood,  setShowAddBlood]  = useState(false);
  const [expandedTest,  setExpandedTest]  = useState<string | null>(null);

  /* Forms */
  const today = new Date().toISOString().split("T")[0];
  const [eventForm, setEventForm] = useState<Omit<HealthEvent, "id">>({
    petId: activePetId, type: "CONSULTATION", title: "", date: today, vetName: "", clinicName: "", description: "", notes: "",
  });
  const [vaxForm, setVaxForm] = useState<Omit<Vaccination, "id">>({
    petId: activePetId, vaccine: "", date: today, nextDue: "", vetName: "", lot: "", notes: "",
  });
  const [medForm, setMedForm] = useState<Omit<Medication, "id">>({
    petId: activePetId, name: "", dosage: "", frequency: "", startDate: today, endDate: "", reason: "", isActive: true,
  });
  const [weightForm, setWeightForm] = useState<Omit<WeightEntry, "id">>({ petId: activePetId, weight: "", date: today, note: "" });
  const [bloodForm, setBloodForm]   = useState<Omit<BloodTestRecord, "id" | "markers">>({ petId: activePetId, title: "", date: today, lab: "" });
  const [bloodMarkerForm, setBloodMarkerForm] = useState<Omit<BloodMarker, "id">>({
    name: "", value: "", unit: "", refLow: "", refHigh: "", collectionDate: today, notes: "",
  });
  const [bloodMarkers, setBloodMarkers] = useState<BloodMarker[]>([]);

  /* Load from localStorage */
  useEffect(() => {
    setEvents(JSON.parse(localStorage.getItem("petto_events") || "null") || SEED_EVENTS);
    setVaccinations(JSON.parse(localStorage.getItem("petto_vaccinations") || "null") || SEED_VACCINATIONS);
    setMedications(JSON.parse(localStorage.getItem("petto_medications") || "null") || SEED_MEDICATIONS);
    setWeights(JSON.parse(localStorage.getItem("petto_weights") || "null") || SEED_WEIGHTS);
    setBloodTests(JSON.parse(localStorage.getItem("petto_bloodtests") || "null") || SEED_BLOODTESTS);
  }, []);

  /* Persist helpers */
  const save = {
    events:       (v: HealthEvent[])      => { setEvents(v);       localStorage.setItem("petto_events",       JSON.stringify(v)); },
    vaccinations: (v: Vaccination[])      => { setVaccinations(v); localStorage.setItem("petto_vaccinations", JSON.stringify(v)); },
    medications:  (v: Medication[])       => { setMedications(v);  localStorage.setItem("petto_medications",  JSON.stringify(v)); },
    weights:      (v: WeightEntry[])      => { setWeights(v);      localStorage.setItem("petto_weights",      JSON.stringify(v)); },
    bloodTests:   (v: BloodTestRecord[])  => { setBloodTests(v);   localStorage.setItem("petto_bloodtests",   JSON.stringify(v)); },
  };

  /* Derived */
  const petName       = pets.find(p => p.id === activePetId)?.name || "Pet";
  const petEvents     = events.filter(e => e.petId === activePetId).sort((a, b) => b.date.localeCompare(a.date));
  const petVax        = vaccinations.filter(v => v.petId === activePetId).sort((a, b) => b.date.localeCompare(a.date));
  const petMeds       = medications.filter(m => m.petId === activePetId);
  const petWeights    = weights.filter(w => w.petId === activePetId).sort((a, b) => a.date.localeCompare(b.date));
  const petBloodTests = bloodTests.filter(b => b.petId === activePetId).sort((a, b) => b.date.localeCompare(a.date));

  const activeMeds = petMeds.filter(m => m.isActive);
  const nextVax    = petVax.filter(v => v.nextDue && !isPast(v.nextDue)).sort((a, b) => a.nextDue.localeCompare(b.nextDue))[0];
  const lastWeight = petWeights.at(-1);
  const lastConsult= petEvents.find(e => e.type === "CONSULTATION");
  const overdueVax = petVax.filter(v => v.nextDue && isPast(v.nextDue));

  /* Build pet context — usa buildRichPetContext quando disponível */
  const buildPetContext = () => {
    // Prioridade: contexto rico do pet-context.ts (lê todos os localStorage keys)
    try {
      const rich = buildRichPetContext(activePetId);
      if (rich) return buildApiContext(rich);
    } catch { /* módulo não disponível no servidor */ }
    // Fallback legado
    try {
      const stored: any[] = JSON.parse(localStorage.getItem("petto_pets") || "[]");
      const pet = stored.find((p: any) => p.id === activePetId);
      if (!pet) return { petId: activePetId, name: petName, species: "", breed: "", age: "", sex: "", weight: lastWeight?.weight || "", allergies: "", conditions: "", medications: activeMeds.map(m => m.name).join(", ") };
      const ageNum = pet.birthDate ? Math.floor((Date.now() - new Date(pet.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : 0;
      const ageStr = ageNum >= 12 ? `${Math.floor(ageNum / 12)} anos` : ageNum > 0 ? `${ageNum} meses` : "";
      return {
        petId: pet.id, name: pet.name, species: pet.species || "", breed: pet.breed || "",
        age: ageStr, sex: pet.sex || "", weight: lastWeight?.weight || pet.weight || "",
        size: pet.weight ? (parseFloat(pet.weight) < 10 ? "pequeno" : parseFloat(pet.weight) < 25 ? "médio" : "grande") : "",
        allergies: pet.allergies || "nenhuma registrada",
        conditions: pet.conditions || "nenhuma registrada",
        chronicConditions: pet.chronicConditions || "nenhuma registrada",
        previousSurgeries: pet.previousSurgeries || "nenhuma registrada",
        neuteredStatus: pet.neuteredStatus || "",
        bodyCondition: pet.bodyCondition || "", activityLevel: pet.activityLevel || "",
        reproductiveStatus: pet.reproductiveStatus || "",
        activeMedications: activeMeds.map(m => `${m.name} (${m.dosage || ""} ${m.frequency || ""})`).join("; ") || "nenhum",
        recentVaccinations: petVax.slice(0, 4).map(v => v.vaccine).join(", ") || "sem registro",
        weightTrend: petWeights.length >= 2 ? (parseFloat(petWeights[petWeights.length - 1].weight) > parseFloat(petWeights[0].weight) + 0.4 ? "aumentando" : parseFloat(petWeights[petWeights.length - 1].weight) < parseFloat(petWeights[0].weight) - 0.4 ? "diminuindo" : "estável") : "sem dados",
        recentEvents: petEvents.slice(0, 3).map(e => `${e.type}: ${e.title} (${e.date})`).join("; ") || "",
        abnormalBloodMarkers: petBloodTests[0]?.markers.filter(m => { const v = parseFloat(m.value), lo = parseFloat(m.refLow), hi = parseFloat(m.refHigh); return !isNaN(v) && !isNaN(lo) && !isNaN(hi) && (v < lo || v > hi); }).map(m => `${m.name}: ${m.value}${m.unit}`).join("; ") || "",
        dietType: pet.dietType || "", foodRestrictions: pet.foodRestrictions || "",
      };
    } catch { return { petId: activePetId, name: petName, species: "", breed: "", age: "", sex: "", weight: "", allergies: "", conditions: "", medications: "" }; }
  };

  /* Tab config */
  const TABS = [
    { key: "overview",    label: "Resumo" },
    { key: "records",     label: "Histórico" },
    { key: "bloodwork",   label: "Hemogramas" },
    { key: "vaccines",    label: "Vacinas" },
    { key: "medications", label: "Medicamentos" },
    { key: "weight",      label: "Peso" },
    { key: "ai",          label: "Especialistas IA" },
  ] as const;

  /* ── render ── */
  return (
    <PettoPageLayout>
      {/* AI specialist full-screen drawer */}
      {openSpecialty && (
        <AISpecialistDrawer
          specialty={openSpecialty.specialty}
          emoji={openSpecialty.emoji}
          label={openSpecialty.label}
          pet={buildPetContext()}
          onClose={() => setOpenSpecialty(null)}
        />
      )}

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 20px 80px" }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ color: "#fff", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: 4 }}>
            Saúde
          </h1>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.82rem" }}>Prontuário médico e cuidados veterinários de {petName}</p>
        </div>

        {/* ── PET SELECTOR ── */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 28 }}>
          {pets.map(p => (
            <button
              key={p.id}
              onClick={() => setActivePetId(p.id)}
              style={{ padding: "7px 16px", borderRadius: 9999, fontSize: "0.82rem", fontWeight: 500, border: "none", cursor: "pointer", transition: "all 0.15s",
                background: activePetId === p.id ? "#fff" : "rgba(255,255,255,0.06)",
                color: activePetId === p.id ? "#000" : "rgba(255,255,255,0.55)" }}
            >{p.name}</button>
          ))}
        </div>

        {/* ── QUICK STATS ROW ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10, marginBottom: 28 }}>
          <OverviewCard icon={<Stethoscope size={14} />} label="Última Consulta" value={lastConsult ? fmtDate(lastConsult.date) : "Sem registro"} accent="#3b82f6" onClick={() => setTab("records")} />
          <OverviewCard icon={<Syringe size={14} />} label="Próxima Vacina" value={nextVax ? fmtDate(nextVax.nextDue) : overdueVax.length > 0 ? `${overdueVax.length} em atraso` : "Em dia"} accent={overdueVax.length > 0 ? "#ef4444" : nextVax && isSoon(nextVax.nextDue) ? "#f59e0b" : "#22c55e"} onClick={() => setTab("vaccines")} />
          <OverviewCard icon={<Pill size={14} />} label="Medicamentos" value={`${activeMeds.length} ativo${activeMeds.length !== 1 ? "s" : ""}`} accent="#a855f7" onClick={() => setTab("medications")} />
          <OverviewCard icon={<Weight size={14} />} label="Último Peso" value={lastWeight ? `${lastWeight.weight} kg` : "Não registrado"} accent="#06b6d4" onClick={() => setTab("weight")} />
        </div>

        {/* ── TAB BAR ── */}
        <div style={{ display: "flex", gap: 2, marginBottom: 24, overflowX: "auto", paddingBottom: 2 }}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{ padding: "7px 14px", borderRadius: 8, fontSize: "0.8rem", fontWeight: 500, border: "none", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.12s",
                background: tab === t.key ? "rgba(255,255,255,0.1)" : "transparent",
                color: tab === t.key ? "#fff" : "rgba(255,255,255,0.4)" }}
            >{t.label}</button>
          ))}
        </div>

        {/* ════════════════════════════════════════════════════════
            OVERVIEW TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Alerts */}
            {overdueVax.length > 0 && (
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "flex-start", gap: 10 }}>
                <AlertCircle size={15} style={{ color: "#ef4444", flexShrink: 0, marginTop: 1 }} />
                <div>
                  <p style={{ color: "#ef4444", fontSize: "0.82rem", fontWeight: 600, marginBottom: 2 }}>Vacinas em atraso</p>
                  <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>
                    {overdueVax.map(v => v.vaccine).join(", ")} — agende com seu veterinário.
                  </p>
                </div>
                <button onClick={() => setTab("vaccines")} style={{ marginLeft: "auto", padding: "4px 10px", borderRadius: 7, background: "rgba(239,68,68,0.15)", border: "none", color: "#ef4444", fontSize: "0.72rem", cursor: "pointer", flexShrink: 0 }}>Ver</button>
              </div>
            )}

            {/* Recent events */}
            <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <SectionLabel>Eventos recentes</SectionLabel>
                <button onClick={() => setTab("records")} style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", background: "none", border: "none", cursor: "pointer" }}>Ver todos</button>
              </div>
              {petEvents.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.78rem", textAlign: "center", padding: "16px 0" }}>Nenhum evento registrado. Adicione uma consulta, exame ou vacina.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {petEvents.slice(0, 5).map((ev, i) => {
                    const Icon = EVENT_ICON[ev.type];
                    return (
                      <div key={ev.id} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 0", borderBottom: i < 4 && i < petEvents.slice(0, 5).length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                        <div style={{ width: 28, height: 28, borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: `${EVENT_COLOR[ev.type]}15` }}>
                          <Icon size={13} style={{ color: EVENT_COLOR[ev.type] }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 500 }}>{ev.title}</div>
                          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: 1 }}>
                            {fmtDate(ev.date)}{ev.vetName ? ` · ${ev.vetName}` : ""}
                          </div>
                        </div>
                        <span style={{ padding: "2px 8px", borderRadius: 9999, fontSize: "0.65rem", fontWeight: 500, background: `${EVENT_COLOR[ev.type]}15`, color: EVENT_COLOR[ev.type], flexShrink: 0 }}>
                          {EVENT_LABEL[ev.type]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              <button onClick={() => { setEventForm({ petId: activePetId, type: "CONSULTATION", title: "", date: today, vetName: "", clinicName: "", description: "", notes: "" }); setShowAddEvent(true); }}
                style={{ marginTop: 14, width: "100%", padding: "9px", borderRadius: 9, border: "1px dashed rgba(255,255,255,0.12)", background: "none", color: "rgba(255,255,255,0.35)", fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Plus size={13} /> Adicionar evento de saúde
              </button>
            </div>

            {/* Active medications summary */}
            {activeMeds.length > 0 && (
              <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <SectionLabel>Medicamentos ativos</SectionLabel>
                  <button onClick={() => setTab("medications")} style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", background: "none", border: "none", cursor: "pointer" }}>Ver todos</button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {activeMeds.map(m => (
                    <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Pill size={13} style={{ color: "#a855f7", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <span style={{ color: "#fff", fontSize: "0.8rem" }}>{m.name}</span>
                        <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginLeft: 8 }}>{m.dosage} · {m.frequency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            MEDICAL HISTORY TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "records" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <SectionLabel>Histórico — {petName}</SectionLabel>
              <button onClick={() => { setEventForm({ petId: activePetId, type: "CONSULTATION", title: "", date: today, vetName: "", clinicName: "", description: "", notes: "" }); setShowAddEvent(true); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 9, background: "#fff", border: "none", color: "#000", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                <Plus size={13} /> Adicionar evento
              </button>
            </div>

            {petEvents.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <Activity size={28} style={{ color: "rgba(255,255,255,0.15)", marginBottom: 12 }} />
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem" }}>Nenhum evento clínico registrado ainda.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {petEvents.map((ev) => {
                  const Icon = EVENT_ICON[ev.type];
                  return (
                    <div key={ev.id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px", display: "flex", gap: 12 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: `${EVENT_COLOR[ev.type]}15`, marginTop: 1 }}>
                        <Icon size={14} style={{ color: EVENT_COLOR[ev.type] }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                          <div>
                            <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 500 }}>{ev.title}</span>
                            <span style={{ marginLeft: 8, padding: "1px 7px", borderRadius: 9999, fontSize: "0.65rem", fontWeight: 500, background: `${EVENT_COLOR[ev.type]}15`, color: EVENT_COLOR[ev.type] }}>
                              {EVENT_LABEL[ev.type]}
                            </span>
                          </div>
                          <button onClick={() => save.events(events.filter(e => e.id !== ev.id))} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                            <Trash2 size={13} style={{ color: "rgba(255,255,255,0.25)" }} />
                          </button>
                        </div>
                        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: 3, display: "flex", gap: 10, flexWrap: "wrap" }}>
                          <span><Calendar size={10} style={{ display: "inline", marginRight: 3 }} />{fmtDate(ev.date)}</span>
                          {ev.vetName    && <span>{ev.vetName}</span>}
                          {ev.clinicName && <span>{ev.clinicName}</span>}
                        </div>
                        {ev.description && <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.78rem", marginTop: 6, lineHeight: 1.5 }}>{ev.description}</p>}
                        {ev.notes       && <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", marginTop: 4, fontStyle: "italic" }}>Note: {ev.notes}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            BLOOD TESTS TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "bloodwork" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <SectionLabel>Hemogramas — {petName}</SectionLabel>
              <button onClick={() => { setBloodForm({ petId: activePetId, title: "", date: today, lab: "" }); setBloodMarkers([]); setShowAddBlood(true); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 9, background: "#fff", border: "none", color: "#000", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                <Plus size={13} /> Adicionar hemograma
              </button>
            </div>

            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "10px 14px", marginBottom: 18, display: "flex", gap: 8 }}>
              <FileText size={13} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0, marginTop: 1 }} />
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", lineHeight: 1.5 }}>
                Use os intervalos de referência do seu laudo. Os resultados precisam de contexto clínico do seu veterinário.
              </p>
            </div>

            {petBloodTests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <span style={{ fontSize: 28, display: "block", marginBottom: 10, opacity: 0.3 }}>🩸</span>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem" }}>Nenhum hemograma registrado ainda.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {petBloodTests.map(bt => {
                  const isOpen   = expandedTest === bt.id;
                  const abnormal = bt.markers.filter(m => getMarkerStatus(m) !== "normal" && getMarkerStatus(m) !== "unknown");
                  const cats     = Array.from(new Set(bt.markers.map(m => MARKER_DESCRIPTIONS[m.name]?.category || "Other")));
                  return (
                    <div key={bt.id} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" }}>
                      <button onClick={() => setExpandedTest(isOpen ? null : bt.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                        <span style={{ fontSize: 18, flexShrink: 0 }}>🩸</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>{bt.title}</span>
                            {abnormal.length > 0 && <span style={{ padding: "1px 7px", borderRadius: 9999, fontSize: "0.65rem", fontWeight: 500, background: "rgba(245,158,11,0.12)", color: "#f59e0b" }}>{abnormal.length} fora da ref.</span>}
                          </div>
                          <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: 2, display: "flex", gap: 10, flexWrap: "wrap" }}>
                            <span>{fmtDate(bt.date)}</span>
                            {bt.lab && <span>{bt.lab}</span>}
                            <span>{bt.markers.length} parâmetros</span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                            {cats.map(c => <span key={c} style={{ padding: "1px 7px", borderRadius: 9999, fontSize: "0.62rem", background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}>{c}</span>)}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                          <button onClick={e => { e.stopPropagation(); save.bloodTests(bloodTests.filter(x => x.id !== bt.id)); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 3 }}>
                            <Trash2 size={13} style={{ color: "rgba(255,255,255,0.25)" }} />
                          </button>
                          {isOpen ? <ChevronUp size={14} style={{ color: "rgba(255,255,255,0.3)" }} /> : <ChevronDown size={14} style={{ color: "rgba(255,255,255,0.3)" }} />}
                        </div>
                      </button>

                      {isOpen && (
                        <div style={{ padding: "0 16px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                          {cats.map(cat => {
                            const catMarkers = bt.markers.filter(m => (MARKER_DESCRIPTIONS[m.name]?.category || "Other") === cat);
                            return (
                              <div key={cat} style={{ marginTop: 14 }}>
                                <SectionLabel>{cat}</SectionLabel>
                                {catMarkers.map(m => <MarkerRow key={m.id} m={m} />)}
                              </div>
                            );
                          })}

                          {abnormal.length > 0 && (
                            <div style={{ marginTop: 16, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "12px 14px" }}>
                              <SectionLabel>Questions to discuss with your veterinarian</SectionLabel>
                              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 5 }}>
                                {["Should any of these results be rechecked?", "Could current medications be influencing these values?", "Are these changes clinically significant?", "Should additional tests be considered?"].map((q, i) => (
                                  <li key={i} style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", display: "flex", gap: 6 }}>
                                    <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>{q}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            VACCINES TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "vaccines" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <SectionLabel>Vacinas — {petName}</SectionLabel>
              <button onClick={() => { setVaxForm({ petId: activePetId, vaccine: "", date: today, nextDue: "", vetName: "", lot: "", notes: "" }); setShowAddVax(true); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 9, background: "#fff", border: "none", color: "#000", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                <Plus size={13} /> Adicionar vacina
              </button>
            </div>

            {petVax.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <Syringe size={28} style={{ color: "rgba(255,255,255,0.15)", marginBottom: 12 }} />
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem" }}>Nenhuma vacina registrada ainda.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {petVax.map(v => {
                  const overdue = v.nextDue && isPast(v.nextDue);
                  const soon    = v.nextDue && isSoon(v.nextDue);
                  const statusColor = overdue ? "#ef4444" : soon ? "#f59e0b" : "#22c55e";
                  const statusLabel = overdue ? "Em atraso" : soon ? "Vence em breve" : "Em dia";
                  return (
                    <div key={v.id} style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${overdue ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.07)"}`, borderRadius: 12, padding: "13px 15px", display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 9999, background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                        <Syringe size={13} style={{ color: "#22c55e" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 500 }}>{v.vaccine}</div>
                        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: 3, display: "flex", gap: 10, flexWrap: "wrap" }}>
                          <span>Aplicada: {fmtDate(v.date)}</span>
                          {v.nextDue && <span style={{ color: overdue ? "#ef4444" : soon ? "#f59e0b" : "rgba(255,255,255,0.35)" }}>Próxima: {fmtDate(v.nextDue)}</span>}
                          {v.vetName && <span>{v.vetName}</span>}
                          {v.lot && <span>Lote: {v.lot}</span>}
                        </div>
                        {v.notes && <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem", marginTop: 3, fontStyle: "italic" }}>{v.notes}</p>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        <span style={{ padding: "2px 8px", borderRadius: 9999, fontSize: "0.65rem", fontWeight: 500, background: `${statusColor}15`, color: statusColor }}>{statusLabel}</span>
                        <button onClick={() => save.vaccinations(vaccinations.filter(x => x.id !== v.id))} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                          <Trash2 size={13} style={{ color: "rgba(255,255,255,0.2)" }} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            MEDICATIONS TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "medications" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <SectionLabel>Medicamentos — {petName}</SectionLabel>
              <button onClick={() => { setMedForm({ petId: activePetId, name: "", dosage: "", frequency: "", startDate: today, endDate: "", reason: "", isActive: true }); setShowAddMed(true); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 9, background: "#fff", border: "none", color: "#000", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                <Plus size={13} /> Adicionar medicamento
              </button>
            </div>

            {/* Active */}
            {activeMeds.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <SectionLabel>Active</SectionLabel>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {activeMeds.map(m => (
                    <div key={m.id} style={{ background: "rgba(168,85,247,0.05)", border: "1px solid rgba(168,85,247,0.15)", borderRadius: 12, padding: "13px 15px", display: "flex", gap: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 9999, background: "rgba(168,85,247,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                        <Pill size={13} style={{ color: "#a855f7" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ color: "#fff", fontSize: "0.82rem", fontWeight: 500 }}>{m.name}</div>
                        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: 3, display: "flex", gap: 10, flexWrap: "wrap" }}>
                          <span>{m.dosage}</span>
                          <span>{m.frequency}</span>
                          <span>Since {fmtDate(m.startDate)}</span>
                        </div>
                        {m.reason && <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", marginTop: 3 }}>{m.reason}</p>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                        <button onClick={() => save.medications(medications.map(x => x.id === m.id ? { ...x, isActive: false } : x))} style={{ padding: "3px 9px", borderRadius: 7, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", cursor: "pointer" }}>Stop</button>
                        <button onClick={() => save.medications(medications.filter(x => x.id !== m.id))} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                          <Trash2 size={13} style={{ color: "rgba(255,255,255,0.2)" }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History */}
            {petMeds.filter(m => !m.isActive).length > 0 && (
              <div>
                <SectionLabel>History</SectionLabel>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {petMeds.filter(m => !m.isActive).map(m => (
                    <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", opacity: 0.6 }}>
                      <Pill size={13} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
                      <div style={{ flex: 1 }}>
                        <span style={{ color: "#fff", fontSize: "0.78rem" }}>{m.name}</span>
                        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.7rem", marginLeft: 8 }}>{fmtDate(m.startDate)} – {m.endDate ? fmtDate(m.endDate) : "Stopped"}</span>
                      </div>
                      <button onClick={() => save.medications(medications.filter(x => x.id !== m.id))} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                        <Trash2 size={12} style={{ color: "rgba(255,255,255,0.2)" }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {petMeds.length === 0 && (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <Pill size={28} style={{ color: "rgba(255,255,255,0.15)", marginBottom: 12 }} />
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem" }}>Nenhum medicamento registrado ainda.</p>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            WEIGHT TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "weight" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <SectionLabel>Histórico de peso — {petName}</SectionLabel>
              <button onClick={() => { setWeightForm({ petId: activePetId, weight: "", date: today, note: "" }); setShowAddWeight(true); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 9, background: "#fff", border: "none", color: "#000", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                <Plus size={13} /> Log weight
              </button>
            </div>

            {petWeights.length > 0 && (
              <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 18px", marginBottom: 16 }}>
                <SectionLabel>Weight trend</SectionLabel>
                <WeightChart entries={petWeights} />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {[...petWeights].reverse().map(w => (
                <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 13px", borderRadius: 10, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <Weight size={13} style={{ color: "#06b6d4", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>{w.weight} kg</span>
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginLeft: 10 }}>{fmtDate(w.date)}</span>
                    {w.note && <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.7rem", marginLeft: 8, fontStyle: "italic" }}>{w.note}</span>}
                  </div>
                  <button onClick={() => save.weights(weights.filter(x => x.id !== w.id))} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                    <Trash2 size={12} style={{ color: "rgba(255,255,255,0.2)" }} />
                  </button>
                </div>
              ))}
              {petWeights.length === 0 && (
                <div style={{ textAlign: "center", padding: "48px 0" }}>
                  <Weight size={28} style={{ color: "rgba(255,255,255,0.15)", marginBottom: 12 }} />
                  <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.82rem" }}>Nenhum registro de peso ainda.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            AI SPECIALISTS TAB
        ════════════════════════════════════════════════════════ */}
        {tab === "ai" && (
          <div>
            <div style={{ marginBottom: 18 }}>
              <h2 style={{ color: "#fff", fontSize: "1.05rem", fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontWeight: 400, marginBottom: 4 }}>Especialistas em IA</h2>
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.78rem" }}>
                Cada assistente usa o prontuário de {petName} como contexto. Selecione um especialista para abrir o chat dedicado.
              </p>
            </div>

            <div style={{ background: "rgba(13,148,136,0.06)", border: "1px solid rgba(13,148,136,0.15)", borderRadius: 10, padding: "10px 14px", marginBottom: 20, display: "flex", gap: 8 }}>
              <AlertCircle size={13} style={{ color: "#0D9488", flexShrink: 0, marginTop: 1 }} />
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.72rem", lineHeight: 1.5 }}>
                Os especialistas usam IA local via Ollama — sem custo e sem chave de API. Informação educacional. Não diagnosticam nem prescrevem.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
              {SPECIALISTS_GRID.map(sp => (
                <AISpecialistCard
                  key={sp.specialty}
                  specialty={sp.specialty}
                  emoji={sp.emoji}
                  label={sp.label}
                  description={sp.description}
                  accentColor={sp.color}
                  pet={buildPetContext()}
                  onOpen={() => setOpenSpecialty({ specialty: sp.specialty, emoji: sp.emoji, label: sp.label })}
                />
              ))}
            </div>
          </div>
        )}

      </div>{/* end max-width wrapper */}

      {/* ═══════════════════════════════════════════════════════════
          MODALS
      ═══════════════════════════════════════════════════════════ */}

      {/* Add health event */}
      {showAddEvent && (
        <Modal title="Add health event" onClose={() => setShowAddEvent(false)}>
          <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Type">
                <select style={selectStyle} value={eventForm.type} onChange={e => setEventForm(f => ({ ...f, type: e.target.value as EventType }))}>
                  {(["CONSULTATION","VACCINATION","MEDICATION_START","EXAM","SURGERY","DENTAL","OTHER"] as EventType[]).map(t => <option key={t} value={t}>{EVENT_LABEL[t]}</option>)}
                </select>
              </Field>
              <Field label="Date *"><input type="date" style={inputStyle} value={eventForm.date} onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))} /></Field>
            </div>
            <Field label="Title *"><input style={inputStyle} placeholder="e.g. Annual checkup" value={eventForm.title} onChange={e => setEventForm(f => ({ ...f, title: e.target.value }))} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Veterinarian"><input style={inputStyle} placeholder="Dr. Name" value={eventForm.vetName} onChange={e => setEventForm(f => ({ ...f, vetName: e.target.value }))} /></Field>
              <Field label="Clinic"><input style={inputStyle} placeholder="Clinic name" value={eventForm.clinicName} onChange={e => setEventForm(f => ({ ...f, clinicName: e.target.value }))} /></Field>
            </div>
            <Field label="Description"><textarea style={{ ...inputStyle, resize: "none" }} rows={2} value={eventForm.description} onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))} placeholder="What happened?" /></Field>
            <Field label="Notes"><input style={inputStyle} value={eventForm.notes} onChange={e => setEventForm(f => ({ ...f, notes: e.target.value }))} placeholder="Follow-up instructions..." /></Field>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "12px 24px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddEvent(false)} style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.82rem" }}>Cancel</button>
            <button disabled={!eventForm.title || !eventForm.date} onClick={() => { if (eventForm.title && eventForm.date) { save.events([...events, { ...eventForm, id: Date.now().toString() }]); setShowAddEvent(false); } }} style={{ padding: "8px 20px", borderRadius: 9, background: "#fff", border: "none", color: "#000", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, opacity: !eventForm.title || !eventForm.date ? 0.4 : 1 }}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add vaccine */}
      {showAddVax && (
        <Modal title="Add vaccination" onClose={() => setShowAddVax(false)}>
          <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Vaccine name *"><input style={inputStyle} placeholder="e.g. V8 (Octuple)" value={vaxForm.vaccine} onChange={e => setVaxForm(f => ({ ...f, vaccine: e.target.value }))} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Date given *"><input type="date" style={inputStyle} value={vaxForm.date} onChange={e => setVaxForm(f => ({ ...f, date: e.target.value }))} /></Field>
              <Field label="Next due"><input type="date" style={inputStyle} value={vaxForm.nextDue} onChange={e => setVaxForm(f => ({ ...f, nextDue: e.target.value }))} /></Field>
              <Field label="Veterinarian"><input style={inputStyle} placeholder="Dr. Name" value={vaxForm.vetName} onChange={e => setVaxForm(f => ({ ...f, vetName: e.target.value }))} /></Field>
              <Field label="Lot number"><input style={inputStyle} placeholder="VX2026-..." value={vaxForm.lot} onChange={e => setVaxForm(f => ({ ...f, lot: e.target.value }))} /></Field>
            </div>
            <Field label="Notes"><input style={inputStyle} value={vaxForm.notes} onChange={e => setVaxForm(f => ({ ...f, notes: e.target.value }))} placeholder="Additional notes..." /></Field>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "12px 24px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddVax(false)} style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.82rem" }}>Cancel</button>
            <button disabled={!vaxForm.vaccine || !vaxForm.date} onClick={() => { if (vaxForm.vaccine && vaxForm.date) { save.vaccinations([...vaccinations, { ...vaxForm, id: Date.now().toString() }]); setShowAddVax(false); } }} style={{ padding: "8px 20px", borderRadius: 9, background: "#fff", border: "none", color: "#000", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, opacity: !vaxForm.vaccine || !vaxForm.date ? 0.4 : 1 }}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add medication */}
      {showAddMed && (
        <Modal title="Add medication" onClose={() => setShowAddMed(false)}>
          <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Medication name *"><input style={inputStyle} placeholder="e.g. Fish Oil" value={medForm.name} onChange={e => setMedForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Dosage"><input style={inputStyle} placeholder="1 capsule" value={medForm.dosage} onChange={e => setMedForm(f => ({ ...f, dosage: e.target.value }))} /></Field>
              <Field label="Frequency"><input style={inputStyle} placeholder="Once daily" value={medForm.frequency} onChange={e => setMedForm(f => ({ ...f, frequency: e.target.value }))} /></Field>
              <Field label="Start date *"><input type="date" style={inputStyle} value={medForm.startDate} onChange={e => setMedForm(f => ({ ...f, startDate: e.target.value }))} /></Field>
              <Field label="End date"><input type="date" style={inputStyle} value={medForm.endDate} onChange={e => setMedForm(f => ({ ...f, endDate: e.target.value }))} /></Field>
            </div>
            <Field label="Reason / condition"><input style={inputStyle} placeholder="Why prescribed?" value={medForm.reason} onChange={e => setMedForm(f => ({ ...f, reason: e.target.value }))} /></Field>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "12px 24px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddMed(false)} style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.82rem" }}>Cancel</button>
            <button disabled={!medForm.name || !medForm.startDate} onClick={() => { if (medForm.name && medForm.startDate) { save.medications([...medications, { ...medForm, id: Date.now().toString() }]); setShowAddMed(false); } }} style={{ padding: "8px 20px", borderRadius: 9, background: "#fff", border: "none", color: "#000", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, opacity: !medForm.name || !medForm.startDate ? 0.4 : 1 }}>Save</button>
          </div>
        </Modal>
      )}

      {/* Log weight */}
      {showAddWeight && (
        <Modal title="Log weight" onClose={() => setShowAddWeight(false)}>
          <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Weight (kg) *"><input type="number" step="0.1" style={inputStyle} placeholder="28.5" value={weightForm.weight} onChange={e => setWeightForm(f => ({ ...f, weight: e.target.value }))} /></Field>
              <Field label="Date *"><input type="date" style={inputStyle} value={weightForm.date} onChange={e => setWeightForm(f => ({ ...f, date: e.target.value }))} /></Field>
            </div>
            <Field label="Note"><input style={inputStyle} placeholder="e.g. After diet change" value={weightForm.note} onChange={e => setWeightForm(f => ({ ...f, note: e.target.value }))} /></Field>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "12px 24px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddWeight(false)} style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.82rem" }}>Cancel</button>
            <button disabled={!weightForm.weight || !weightForm.date} onClick={() => { if (weightForm.weight && weightForm.date) { save.weights([...weights, { ...weightForm, id: Date.now().toString() }]); setShowAddWeight(false); } }} style={{ padding: "8px 20px", borderRadius: 9, background: "#fff", border: "none", color: "#000", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, opacity: !weightForm.weight || !weightForm.date ? 0.4 : 1 }}>Save</button>
          </div>
        </Modal>
      )}

      {/* Add blood test */}
      {showAddBlood && (
        <Modal title="Add blood test" onClose={() => setShowAddBlood(false)} wide>
          <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            <Field label="Test / panel name *"><input style={inputStyle} placeholder="e.g. Annual Blood Panel" value={bloodForm.title} onChange={e => setBloodForm(f => ({ ...f, title: e.target.value }))} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Collection date *"><input type="date" style={inputStyle} value={bloodForm.date} onChange={e => setBloodForm(f => ({ ...f, date: e.target.value }))} /></Field>
              <Field label="Laboratory"><input style={inputStyle} placeholder="Lab name" value={bloodForm.lab} onChange={e => setBloodForm(f => ({ ...f, lab: e.target.value }))} /></Field>
            </div>

            {/* Add parameters */}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12, marginTop: 4 }}>
              <SectionLabel>Parameters ({bloodMarkers.length} added)</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                <Field label="Name *"><input style={inputStyle} placeholder="e.g. ALT" value={bloodMarkerForm.name} onChange={e => setBloodMarkerForm(f => ({ ...f, name: e.target.value }))} /></Field>
                <Field label="Value *"><input style={inputStyle} placeholder="68" value={bloodMarkerForm.value} onChange={e => setBloodMarkerForm(f => ({ ...f, value: e.target.value }))} /></Field>
                <Field label="Unit"><input style={inputStyle} placeholder="U/L" value={bloodMarkerForm.unit} onChange={e => setBloodMarkerForm(f => ({ ...f, unit: e.target.value }))} /></Field>
                <Field label="Ref. low"><input style={inputStyle} placeholder="10" value={bloodMarkerForm.refLow} onChange={e => setBloodMarkerForm(f => ({ ...f, refLow: e.target.value }))} /></Field>
                <Field label="Ref. high"><input style={inputStyle} placeholder="60" value={bloodMarkerForm.refHigh} onChange={e => setBloodMarkerForm(f => ({ ...f, refHigh: e.target.value }))} /></Field>
                <Field label="Note"><input style={inputStyle} placeholder="Optional" value={bloodMarkerForm.notes} onChange={e => setBloodMarkerForm(f => ({ ...f, notes: e.target.value }))} /></Field>
              </div>
              <button disabled={!bloodMarkerForm.name || !bloodMarkerForm.value} onClick={() => { if (bloodMarkerForm.name && bloodMarkerForm.value) { setBloodMarkers(prev => [...prev, { ...bloodMarkerForm, id: Date.now().toString() }]); setBloodMarkerForm({ name: "", value: "", unit: "", refLow: "", refHigh: "", collectionDate: bloodForm.date, notes: "" }); } }} style={{ width: "100%", padding: "8px", borderRadius: 9, border: "1px dashed rgba(255,255,255,0.15)", background: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: "0.78rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, opacity: !bloodMarkerForm.name || !bloodMarkerForm.value ? 0.4 : 1 }}>
                <Plus size={12} /> Add parameter
              </button>

              {bloodMarkers.length > 0 && (
                <div style={{ maxHeight: 120, overflowY: "auto", marginTop: 8, display: "flex", flexDirection: "column", gap: 3 }}>
                  {bloodMarkers.map((m, i) => (
                    <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 10px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
                      <span style={{ color: "#fff", fontSize: "0.75rem" }}>{m.name}: <strong>{m.value} {m.unit}</strong>{m.refLow && m.refHigh ? ` (ref ${m.refLow}–${m.refHigh})` : ""}</span>
                      <button onClick={() => setBloodMarkers(prev => prev.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)", fontSize: "0.9rem" }}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", padding: "12px 24px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddBlood(false)} style={{ padding: "8px 16px", borderRadius: 9, background: "rgba(255,255,255,0.06)", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", fontSize: "0.82rem" }}>Cancel</button>
            <button disabled={!bloodForm.title || !bloodForm.date} onClick={() => { if (bloodForm.title && bloodForm.date) { save.bloodTests([...bloodTests, { ...bloodForm, id: Date.now().toString(), markers: bloodMarkers }]); setShowAddBlood(false); } }} style={{ padding: "8px 20px", borderRadius: 9, background: "#fff", border: "none", color: "#000", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600, opacity: !bloodForm.title || !bloodForm.date ? 0.4 : 1 }}>Save blood test</button>
          </div>
        </Modal>
      )}

    </PettoPageLayout>
  );
}
