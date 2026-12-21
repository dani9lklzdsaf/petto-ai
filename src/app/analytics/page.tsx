"use client";

import { useState } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import { TrendingUp, TrendingDown, Activity, Heart, Syringe, Pill } from "lucide-react";

const PETS = [{ id: "1", name: "Luna" }, { id: "2", name: "Thor" }, { id: "3", name: "Mel" }, { id: "4", name: "Simba" }];

/* ── Per-pet data ──────────────────────────────────────────────── */
const PET_DATA: Record<string, {
  weightHistory: { month: string; value: number }[];
  healthEvents: { month: string; consultations: number; vaccines: number; exams: number }[];
  medicationAdherence: number;
  vaccinationCompliance: number;
  appointmentsThisYear: number;
  healthScore: number;
  trend: "up" | "down" | "stable";
}> = {
  "1": {
    weightHistory: [
      { month: "Oct", value: 26.5 }, { month: "Dec", value: 27.0 }, { month: "Feb", value: 27.2 },
      { month: "Apr", value: 27.8 }, { month: "Jun", value: 28.0 }, { month: "Sep", value: 28.0 },
    ],
    healthEvents: [
      { month: "Q1", consultations: 1, vaccines: 1, exams: 0 },
      { month: "Q2", consultations: 2, vaccines: 1, exams: 1 },
      { month: "Q3", consultations: 1, vaccines: 0, exams: 0 },
    ],
    medicationAdherence: 95, vaccinationCompliance: 100, appointmentsThisYear: 4, healthScore: 92, trend: "stable",
  },
  "2": {
    weightHistory: [
      { month: "Oct", value: 31.5 }, { month: "Dec", value: 32.1 }, { month: "Feb", value: 33.0 },
      { month: "Apr", value: 33.4 }, { month: "Jun", value: 34.0 }, { month: "Sep", value: 34.0 },
    ],
    healthEvents: [
      { month: "Q1", consultations: 0, vaccines: 0, exams: 0 },
      { month: "Q2", consultations: 1, vaccines: 2, exams: 0 },
      { month: "Q3", consultations: 1, vaccines: 0, exams: 1 },
    ],
    medicationAdherence: 88, vaccinationCompliance: 100, appointmentsThisYear: 3, healthScore: 85, trend: "up",
  },
  "3": {
    weightHistory: [
      { month: "Dec", value: 4.0 }, { month: "Feb", value: 4.1 }, { month: "Apr", value: 4.1 },
      { month: "Jun", value: 4.2 }, { month: "Aug", value: 4.2 }, { month: "Sep", value: 4.2 },
    ],
    healthEvents: [
      { month: "Q1", consultations: 1, vaccines: 1, exams: 0 },
      { month: "Q2", consultations: 0, vaccines: 0, exams: 0 },
      { month: "Q3", consultations: 1, vaccines: 0, exams: 0 },
    ],
    medicationAdherence: 72, vaccinationCompliance: 100, appointmentsThisYear: 3, healthScore: 74, trend: "stable",
  },
  "4": {
    weightHistory: [
      { month: "Aug", value: 7.3 }, { month: "Oct", value: 7.5 }, { month: "Dec", value: 7.7 },
      { month: "Feb", value: 7.8 }, { month: "Apr", value: 7.8 }, { month: "Sep", value: 7.8 },
    ],
    healthEvents: [
      { month: "Q1", consultations: 0, vaccines: 2, exams: 0 },
      { month: "Q2", consultations: 1, vaccines: 0, exams: 0 },
      { month: "Q3", consultations: 0, vaccines: 0, exams: 1 },
    ],
    medicationAdherence: 90, vaccinationCompliance: 75, appointmentsThisYear: 2, healthScore: 78, trend: "stable",
  },
};

function LineChart({ data, color }: { data: { month: string; value: number }[]; color: string }) {
  if (data.length < 2) return null;
  const W = 360, H = 80;
  const vals = data.map(d => d.value);
  const min = Math.min(...vals) * 0.97;
  const max = Math.max(...vals) * 1.02;
  const px = (i: number) => (i / (data.length - 1)) * (W - 24) + 12;
  const py = (v: number) => H - 12 - ((v - min) / (max - min)) * (H - 24);
  const path = data.map((d, i) => `${i === 0 ? "M" : "L"} ${px(i)} ${py(d.value)}`).join(" ");
  const fill = `${path} L ${px(data.length - 1)} ${H} L ${px(0)} ${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: H }}>
      <defs>
        <linearGradient id={`lg${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#lg${color.replace("#", "")})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={px(i)} cy={py(d.value)} r="3" fill={color} />
          <text x={px(i)} y={H - 1} textAnchor="middle" fontSize="7.5" fill="#888">{d.month}</text>
          <text x={px(i)} y={py(d.value) - 7} textAnchor="middle" fontSize="7.5" fill={color} fontWeight="600">{d.value}</text>
        </g>
      ))}
    </svg>
  );
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 36, c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  return (
    <svg width="90" height="90" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="8" />
      <circle cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
        style={{ transform: "rotate(-90deg)", transformOrigin: "45px 45px" }} />
      <text x="45" y="49" textAnchor="middle" fontSize="16" fontWeight="700" fill={color}>{score}</text>
      <text x="45" y="61" textAnchor="middle" fontSize="8" fill="#888">/ 100</text>
    </svg>
  );
}

export default function AnalyticsPage() {
  const [activePetId, setActivePetId] = useState("1");
  const data = PET_DATA[activePetId];
  const petName = PETS.find(p => p.id === activePetId)?.name || "Pet";

  const scoreColor = data.healthScore >= 85 ? "#16A34A" : data.healthScore >= 70 ? "#D97706" : "#DC2626";

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Analytics</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Health trends and insights per pet</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {PETS.map(p => (
              <button key={p.id} onClick={() => setActivePetId(p.id)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{ background: activePetId === p.id ? "#111" : "var(--bg-card)", color: activePetId === p.id ? "#fff" : "var(--text-secondary)", border: `1px solid ${activePetId === p.id ? "transparent" : "var(--border-card)"}` }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Health Score", value: `${data.healthScore}`, icon: Heart, color: scoreColor, sub: data.trend === "up" ? "↑ Improving" : data.trend === "down" ? "↓ Declining" : "→ Stable" },
            { label: "Med Adherence", value: `${data.medicationAdherence}%`, icon: Pill, color: data.medicationAdherence >= 85 ? "#16A34A" : "#D97706", sub: "This month" },
            { label: "Vaccine Status", value: `${data.vaccinationCompliance}%`, icon: Syringe, color: data.vaccinationCompliance === 100 ? "#16A34A" : "#D97706", sub: "Compliance rate" },
            { label: "Appointments", value: String(data.appointmentsThisYear), icon: Activity, color: "#2563EB", sub: "This year" },
          ].map(k => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="dash-card p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Icon size={13} style={{ color: k.color }} />
                  <span className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "rgba(255,255,255,0.36)" }}>{k.label}</span>
                </div>
                <div className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: k.color }}>{k.value}</div>
                <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{k.sub}</div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Health Score Ring */}
          <div className="dash-card p-5 flex flex-col items-center justify-center">
            <h3 className="text-sm font-semibold mb-4 self-start" style={{ color: "#ffffff" }}>Overall Health Score</h3>
            <ScoreRing score={data.healthScore} color={scoreColor} />
            <p className="text-xs mt-3 text-center" style={{ color: "rgba(255,255,255,0.36)" }}>
              {data.healthScore >= 85 ? "Excellent condition" : data.healthScore >= 70 ? "Needs some attention" : "Requires veterinary care"}
            </p>
            <div className="w-full mt-4 space-y-2">
              {[
                { label: "Medications", value: data.medicationAdherence, color: "#9333EA" },
                { label: "Vaccines", value: data.vaccinationCompliance, color: "#16A34A" },
              ].map(bar => (
                <div key={bar.label}>
                  <div className="flex justify-between text-xs mb-1" style={{ color: "rgba(255,255,255,0.36)" }}>
                    <span>{bar.label}</span><span style={{ color: bar.color }}>{bar.value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
                    <div className="h-full rounded-full" style={{ width: `${bar.value}%`, background: bar.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weight Chart */}
          <div className="dash-card p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: "#ffffff" }}>Weight Evolution — {petName}</h3>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: data.trend === "stable" ? "#16A34A" : "#D97706" }}>
                {data.trend === "up" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {data.trend === "stable" ? "Stable" : data.trend === "up" ? "+trending" : "Declining"}
              </div>
            </div>
            <LineChart data={data.weightHistory} color="#2563EB" />
            <div className="flex justify-between mt-2 text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>
              <span>Start: {data.weightHistory[0]?.value} kg</span>
              <span>Current: {data.weightHistory.at(-1)?.value} kg</span>
              <span>Change: {((data.weightHistory.at(-1)?.value || 0) - (data.weightHistory[0]?.value || 0)).toFixed(1)} kg</span>
            </div>
          </div>

          {/* Health Events */}
          <div className="dash-card p-5 lg:col-span-2">
            <h3 className="text-sm font-semibold mb-4" style={{ color: "#ffffff" }}>Health Events by Quarter</h3>
            <div className="grid grid-cols-3 gap-3">
              {data.healthEvents.map(q => (
                <div key={q.month} className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <div className="text-xs font-semibold mb-2" style={{ color: "rgba(255,255,255,0.62)" }}>{q.month}</div>
                  <div className="space-y-1.5">
                    {[
                      { label: "Consultations", value: q.consultations, color: "#2563EB" },
                      { label: "Vaccines", value: q.vaccines, color: "#16A34A" },
                      { label: "Exams", value: q.exams, color: "#D97706" },
                    ].map(item => (
                      <div key={item.label} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                        <span className="text-[11px] flex-1" style={{ color: "rgba(255,255,255,0.36)" }}>{item.label}</span>
                        <span className="text-xs font-semibold" style={{ color: item.value > 0 ? item.color : "var(--text-muted)" }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity breakdown */}
          <div className="dash-card p-5">
            <h3 className="text-sm font-semibold mb-4" style={{ color: "#ffffff" }}>Care Summary</h3>
            <div className="space-y-3">
              {[
                { label: "Total Consultations", value: data.healthEvents.reduce((s, q) => s + q.consultations, 0), icon: "🏥", color: "#2563EB" },
                { label: "Total Vaccines", value: data.healthEvents.reduce((s, q) => s + q.vaccines, 0), icon: "💉", color: "#16A34A" },
                { label: "Total Exams", value: data.healthEvents.reduce((s, q) => s + q.exams, 0), icon: "🔬", color: "#D97706" },
                { label: "Weight Records", value: data.weightHistory.length, icon: "⚖️", color: "#0891B2" },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{item.icon}</span>
                    <span className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{item.label}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: item.value > 0 ? item.color : "var(--text-muted)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PettoPageLayout>
  );
}
