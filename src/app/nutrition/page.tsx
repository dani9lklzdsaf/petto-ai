/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import AIChatPanel from "@/components/ai/AIChatPanel";
import {
  Plus, X, Trash2, Droplets, Apple, AlertTriangle,
  CheckCircle, TrendingUp, Clock, Search, Info, Scale
} from "lucide-react";

/* ── Types ──────────────────────────────────────────────────────── */
interface Meal {
  id: string; petId: string; food: string; brand: string; type: string;
  amount: string; unit: string; calories: string; time: string; date: string; notes: string;
}
interface WaterEntry { id: string; petId: string; amount: string; date: string; }
interface FoodSafetyEntry { id: string; petId: string; food: string; species: string; risk: "safe" | "caution" | "toxic"; notes: string; date: string; }
interface DietChange { id: string; petId: string; date: string; from: string; to: string; reason: string; }
interface FeedingPlan {
  id: string; petId: string; createdAt: string; species: string; breed: string; age: string;
  weight: string; bodyCondition: string; activity: string; goal: string; vetRestrictions: string;
  meals: Array<{ time: string; label: string; food: string; amount: string; notes: string }>;
  dailyCalories: string; waterTarget: string; notes: string;
}

const PETS_DEFAULT = [{ id: "1", name: "Luna" }, { id: "2", name: "Thor" }, { id: "3", name: "Mel" }, { id: "4", name: "Simba" }];
const FEEDING_PLAN_STORAGE_KEY = "petto_feeding_plans";

const SEED_MEALS: Meal[] = [
  { id: "ml1", petId: "1", food: "Royal Canin Medium Adult", brand: "Royal Canin", type: "Dry Kibble", amount: "250", unit: "g", calories: "875", time: "07:00", date: "2026-09-23", notes: "" },
  { id: "ml2", petId: "1", food: "Royal Canin Medium Adult", brand: "Royal Canin", type: "Dry Kibble", amount: "250", unit: "g", calories: "875", time: "18:00", date: "2026-09-23", notes: "" },
  { id: "ml3", petId: "2", food: "Hill's Science Diet Adult Large Breed", brand: "Hill's", type: "Dry Kibble", amount: "320", unit: "g", calories: "1120", time: "07:30", date: "2026-09-23", notes: "" },
  { id: "ml4", petId: "2", food: "Hill's Science Diet Adult Large Breed", brand: "Hill's", type: "Dry Kibble", amount: "320", unit: "g", calories: "1120", time: "18:30", date: "2026-09-23", notes: "" },
  { id: "ml5", petId: "3", food: "Whiskas Adult Ocean Fish", brand: "Whiskas", type: "Wet Food", amount: "85", unit: "g", calories: "75", time: "08:00", date: "2026-09-23", notes: "Dairy-free verified" },
  { id: "ml6", petId: "4", food: "Purina Pro Plan Adult Indoor", brand: "Purina", type: "Dry Kibble", amount: "75", unit: "g", calories: "285", time: "07:00", date: "2026-09-23", notes: "" },
];
const SEED_WATER: WaterEntry[] = [
  { id: "wt1", petId: "1", amount: "600", date: "2026-09-23" },
  { id: "wt2", petId: "2", amount: "800", date: "2026-09-23" },
  { id: "wt3", petId: "3", amount: "150", date: "2026-09-23" },
  { id: "wt4", petId: "4", amount: "180", date: "2026-09-23" },
];
const SEED_SAFETY: FoodSafetyEntry[] = [
  { id: "fs1", petId: "1", food: "Grapes", species: "DOG", risk: "toxic", notes: "Can cause acute kidney failure in dogs. Avoid completely.", date: "2026-08-01" },
  { id: "fs2", petId: "1", food: "Blueberries", species: "DOG", risk: "safe", notes: "Safe in small amounts as treat. Good antioxidants.", date: "2026-08-10" },
  { id: "fs3", petId: "1", food: "Chicken (plain, cooked)", species: "DOG", risk: "caution", notes: "Luna is allergic to chicken protein. Avoid despite being generally safe for dogs.", date: "2026-09-01" },
  { id: "fs4", petId: "3", food: "Milk / Dairy", species: "CAT", risk: "toxic", notes: "Mel is lactose intolerant. Causes GI upset.", date: "2026-07-15" },
  { id: "fs5", petId: "3", food: "Tuna (canned in water)", species: "CAT", risk: "caution", notes: "Occasional treat only. High mercury with regular use.", date: "2026-08-20" },
];
const SEED_DIET_CHANGES: DietChange[] = [
  { id: "dc1", petId: "1", date: "2026-01-15", from: "Mixed dry/wet diet", to: "Royal Canin Medium Adult (dry only)", reason: "Vet recommended for hip dysplasia management" },
  { id: "dc2", petId: "3", date: "2025-12-01", from: "Generic cat food", to: "Whiskas Adult Ocean Fish (dairy-free)", reason: "Switched after dairy intolerance confirmed" },
];

function fmtDate(d: string) {
  if (!d) return "—";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function RiskBadge({ risk }: { risk: FoodSafetyEntry["risk"] }) {
  if (risk === "safe") return <span className="status-badge status-good"><CheckCircle size={10} />Safe</span>;
  if (risk === "caution") return <span className="status-badge status-warn"><AlertTriangle size={10} />Caution</span>;
  return <span className="status-badge status-alert"><AlertTriangle size={10} />Toxic</span>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]">
            <X size={16} style={{ color: "rgba(255,255,255,0.36)" }} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── FeedingPlanTab — extracted as proper component ─────────────── */
function FeedingPlanTab({ activePetId, petName }: { activePetId: string; petName: string }) {
  const [plans, setPlans] = useState<FeedingPlan[]>(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem(FEEDING_PLAN_STORAGE_KEY) || "[]");
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ petId: activePetId, species: "DOG", breed: "", age: "", weight: "", bodyCondition: "Ideal", activity: "Moderate", goal: "Maintenance", vetRestrictions: "" });
  const [mealLines, setMealLines] = useState([{ time: "07:00", label: "Breakfast", food: "", amount: "", notes: "" }]);
  const [dailyCal, setDailyCal] = useState("");
  const [waterTarget, setWaterTarget] = useState("");
  const [planNotes, setPlanNotes] = useState("");

  const savePlans = (v: FeedingPlan[]) => { setPlans(v); localStorage.setItem(FEEDING_PLAN_STORAGE_KEY, JSON.stringify(v)); };
  const petPlans = plans.filter(p => p.petId === activePetId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-heading italic text-white mb-1" style={{ fontSize: "1.3rem" }}>Feeding Plan</h2>
          <p className="font-body text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Create structured feeding schedules for {petName}.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="dash-btn dash-btn-primary text-xs py-2 px-4">
          <Plus size={13} /> New Plan
        </button>
      </div>

      <div className="liquid-glass rounded-xl p-3 mb-5 flex items-start gap-2">
        <Info size={12} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0, marginTop: 1 }} />
        <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>
          Feeding plans are educational references. Veterinarian instructions always take priority. Any dietary change should be discussed with your veterinarian.
        </p>
      </div>

      {petPlans.length === 0 && !showForm && (
        <div className="liquid-glass rounded-2xl flex flex-col items-center py-16 text-center">
          <span style={{ fontSize: 36 }} className="mb-3">🍽️</span>
          <p className="font-body font-medium text-white text-sm mb-1">No feeding plans yet</p>
          <p className="font-body text-xs mb-5" style={{ color: "rgba(255,255,255,0.4)" }}>Create a structured feeding schedule for {petName}</p>
          <button onClick={() => setShowForm(true)} className="dash-btn dash-btn-primary"><Plus size={13} /> Create Plan</button>
        </div>
      )}

      {showForm && (
        <div className="liquid-glass rounded-2xl p-5 mb-5 space-y-4">
          <h3 className="font-heading italic text-white" style={{ fontSize: "1.05rem" }}>New Feeding Plan — {petName}</h3>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Species", key: "species", type: "select", opts: ["DOG","CAT","RABBIT","BIRD","FISH","OTHER"] },
              { label: "Breed", key: "breed", type: "input", placeholder: "e.g. Golden Retriever" },
              { label: "Age", key: "age", type: "input", placeholder: "e.g. 6 years" },
              { label: "Current Weight (kg)", key: "weight", type: "input", placeholder: "28" },
              { label: "Body Condition", key: "bodyCondition", type: "select", opts: ["Underweight","Below Ideal","Ideal","Above Ideal","Overweight"] },
              { label: "Activity Level", key: "activity", type: "select", opts: ["Sedentary","Low","Moderate","Active","Highly Active"] },
              { label: "Primary Goal", key: "goal", type: "select", opts: ["Maintenance","Weight Loss","Weight Gain","Senior Health","Puppy/Kitten Growth","Medical Diet"] },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>{f.label}</label>
                {f.type === "select" ? (
                  <select className="dash-select" value={(form as Record<string, string>)[f.key]} onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))}>
                    {f.opts!.map(o => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className="dash-input" placeholder={f.placeholder} value={(form as Record<string, string>)[f.key]} onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))} />
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Veterinarian Restrictions / Instructions</label>
            <textarea className="dash-input resize-none" rows={2} value={form.vetRestrictions} onChange={e => setForm(v => ({ ...v, vetRestrictions: e.target.value }))} placeholder="e.g. No chicken, dairy or beef treats. Low phosphorus diet." />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>Meal Schedule</label>
              <button onClick={() => setMealLines(prev => [...prev, { time: "", label: "", food: "", amount: "", notes: "" }])} className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>+ Add meal</button>
            </div>
            {mealLines.map((ml, i) => (
              <div key={i} className="grid grid-cols-5 gap-2 mb-2">
                <input className="dash-input" type="time" value={ml.time} onChange={e => setMealLines(prev => prev.map((x, j) => j === i ? { ...x, time: e.target.value } : x))} />
                <input className="dash-input" placeholder="Breakfast" value={ml.label} onChange={e => setMealLines(prev => prev.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
                <input className="dash-input col-span-2" placeholder="Food / brand" value={ml.food} onChange={e => setMealLines(prev => prev.map((x, j) => j === i ? { ...x, food: e.target.value } : x))} />
                <input className="dash-input" placeholder="Amount" value={ml.amount} onChange={e => setMealLines(prev => prev.map((x, j) => j === i ? { ...x, amount: e.target.value } : x))} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Est. Daily Calories</label>
              <input className="dash-input" placeholder="kcal/day" value={dailyCal} onChange={e => setDailyCal(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Daily Water Target (ml)</label>
              <input className="dash-input" placeholder="ml/day" value={waterTarget} onChange={e => setWaterTarget(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Plan Notes</label>
            <textarea className="dash-input resize-none" rows={2} value={planNotes} onChange={e => setPlanNotes(e.target.value)} placeholder="Additional context or instructions..." />
          </div>

          <div className="flex gap-3 justify-end">
            <button onClick={() => setShowForm(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button
              onClick={() => {
                savePlans([...plans, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString(), meals: mealLines, dailyCalories: dailyCal, waterTarget, notes: planNotes }]);
                setShowForm(false);
              }}
              className="dash-btn dash-btn-primary"
            >
              Save Plan
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {petPlans.map(plan => (
          <div key={plan.id} className="liquid-glass rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="font-heading italic text-white" style={{ fontSize: "1.05rem" }}>{plan.goal} Plan</span>
                <div className="flex gap-2 mt-1 flex-wrap">
                  <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{new Date(plan.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  {plan.species && <span className="liquid-glass rounded-full px-2 py-0.5 font-body text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>{plan.species}</span>}
                  {plan.bodyCondition && <span className="liquid-glass rounded-full px-2 py-0.5 font-body text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>{plan.bodyCondition}</span>}
                  {plan.activity && <span className="liquid-glass rounded-full px-2 py-0.5 font-body text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>{plan.activity} activity</span>}
                </div>
              </div>
              <button onClick={() => savePlans(plans.filter(p => p.id !== plan.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10">
                <Trash2 size={11} className="text-red-400" />
              </button>
            </div>

            {plan.meals.filter(m => m.food || m.label).length > 0 && (
              <div className="space-y-2 mb-3">
                {plan.meals.filter(m => m.food || m.label).map((m, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: "rgba(255,255,255,0.04)" }}>
                    <span className="font-body text-xs font-semibold text-white" style={{ minWidth: 44 }}>{m.time || "—"}</span>
                    <span className="font-body text-xs font-medium text-white">{m.label || "Meal"}</span>
                    <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>{m.food}</span>
                    {m.amount && <span className="font-body text-xs ml-auto" style={{ color: "rgba(255,255,255,0.4)" }}>{m.amount}</span>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              {plan.dailyCalories && <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>~{plan.dailyCalories} kcal/day</span>}
              {plan.waterTarget && <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Water: {plan.waterTarget} ml/day</span>}
            </div>

            {plan.vetRestrictions && (
              <div className="mt-3 rounded-lg px-3 py-2" style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.15)" }}>
                <span className="font-body text-xs font-semibold" style={{ color: "#f87171" }}>Vet Instructions: </span>
                <span className="font-body text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>{plan.vetRestrictions}</span>
              </div>
            )}

            {plan.notes && (
              <p className="font-body text-xs mt-2 italic" style={{ color: "rgba(255,255,255,0.35)" }}>{plan.notes}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function NutritionPage() {
  const [activePetId, setActivePetId] = useState("1");
  const [tab, setTab] = useState<"daily" | "aifood" | "feedingplan" | "safety" | "history" | "water">("daily");

  const [meals, setMeals] = useState<Meal[]>([]);
  const [water, setWater] = useState<WaterEntry[]>([]);
  const [safety, setSafety] = useState<FoodSafetyEntry[]>([]);
  const [dietChanges, setDietChanges] = useState<DietChange[]>([]);
  const [safetySearch, setSafetySearch] = useState("");

  useEffect(() => {
    setMeals(JSON.parse(localStorage.getItem("petto_meals") || "null") || SEED_MEALS);
    setWater(JSON.parse(localStorage.getItem("petto_water") || "null") || SEED_WATER);
    setSafety(JSON.parse(localStorage.getItem("petto_safety") || "null") || SEED_SAFETY);
    setDietChanges(JSON.parse(localStorage.getItem("petto_diet_changes") || "null") || SEED_DIET_CHANGES);
  }, []);

  const saveMeals = (v: Meal[]) => { setMeals(v); localStorage.setItem("petto_meals", JSON.stringify(v)); };
  const saveWater = (v: WaterEntry[]) => { setWater(v); localStorage.setItem("petto_water", JSON.stringify(v)); };
  const saveSafety = (v: FoodSafetyEntry[]) => { setSafety(v); localStorage.setItem("petto_safety", JSON.stringify(v)); };
  const saveDietChanges = (v: DietChange[]) => { setDietChanges(v); localStorage.setItem("petto_diet_changes", JSON.stringify(v)); };

  const today = new Date().toISOString().split("T")[0];
  const petMeals = meals.filter(m => m.petId === activePetId);
  const todayMeals = petMeals.filter(m => m.date === today);
  const todayCalories = todayMeals.reduce((sum, m) => sum + (parseFloat(m.calories) || 0), 0);
  const todayWater = water.find(w => w.petId === activePetId && w.date === today);
  const petSafety = safety.filter(s => s.petId === activePetId);
  const petDietChanges = dietChanges.filter(d => d.petId === activePetId);
  const petName = PETS_DEFAULT.find(p => p.id === activePetId)?.name || "Pet";

  const [showAddMeal, setShowAddMeal] = useState(false);
  const [mealForm, setMealForm] = useState<Omit<Meal, "id">>({ petId: activePetId, food: "", brand: "", type: "Dry Kibble", amount: "", unit: "g", calories: "", time: "", date: today, notes: "" });
  const [showAddWater, setShowAddWater] = useState(false);
  const [waterForm, setWaterForm] = useState({ amount: "", date: today });
  const [showAddSafety, setShowAddSafety] = useState(false);
  const [safetyForm, setSafetyForm] = useState<Omit<FoodSafetyEntry, "id">>({ petId: activePetId, food: "", species: "DOG", risk: "safe", notes: "", date: today });
  const [showAddChange, setShowAddChange] = useState(false);
  const [changeForm, setChangeForm] = useState<Omit<DietChange, "id">>({ petId: activePetId, date: today, from: "", to: "", reason: "" });

  const TABS = [
    { key: "daily",       label: "Nutrição Diária" },
    { key: "aifood",      label: "Verificação IA" },
    { key: "feedingplan", label: "Plano Alimentar" },
    { key: "safety",      label: "Segurança Alimentar" },
    { key: "history",     label: "Diet History" },
    { key: "water",       label: "Water Intake" },
  ] as const;

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em" }}>Nutrition</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Feeding plans, food safety & diet tracking</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {PETS_DEFAULT.map(p => (
              <button key={p.id} onClick={() => setActivePetId(p.id)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{ background: activePetId === p.id ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)", color: activePetId === p.id ? "#fff" : "rgba(255,255,255,0.55)", border: `1px solid ${activePetId === p.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}` }}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Overview cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { icon: <Apple size={15} />, label: "Today's Calories", value: todayCalories > 0 ? `${todayCalories} kcal` : "Not logged", color: "#16A34A" },
            { icon: <Clock size={15} />, label: "Meals Today", value: `${todayMeals.length} meal${todayMeals.length !== 1 ? "s" : ""}`, color: "#D97706" },
            { icon: <Droplets size={15} />, label: "Water Today", value: todayWater ? `${todayWater.amount} ml` : "Not logged", color: "#2563EB" },
            { icon: <AlertTriangle size={15} />, label: "Safety Alerts", value: `${petSafety.filter(s => s.risk === "toxic").length} toxic`, color: petSafety.filter(s => s.risk === "toxic").length > 0 ? "#DC2626" : "#16A34A" },
          ].map(c => (
            <div key={c.label} className="dash-card p-4">
              <div className="flex items-center gap-2 mb-2" style={{ color: c.color }}>{c.icon}<span className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "rgba(255,255,255,0.36)" }}>{c.label}</span></div>
              <div className="text-sm font-semibold text-white">{c.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit flex-wrap" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{ background: tab === t.key ? "#111" : "transparent", color: tab === t.key ? "#fff" : "rgba(255,255,255,0.55)" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── DAILY NUTRITION ─────────────────────────────────────── */}
        {tab === "daily" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base text-white">{petName}&apos;s Meals — Today</h2>
              <button onClick={() => { setMealForm({ petId: activePetId, food: "", brand: "", type: "Dry Kibble", amount: "", unit: "g", calories: "", time: "", date: today, notes: "" }); setShowAddMeal(true); }} className="dash-btn dash-btn-primary text-xs py-2 px-4">
                <Plus size={13} /> Log Meal
              </button>
            </div>

            {todayCalories > 0 && (
              <div className="dash-card p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-white">Daily Calorie Intake</span>
                  <span className="text-sm font-bold" style={{ color: "#16A34A" }}>{todayCalories} kcal</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${Math.min((todayCalories / 1800) * 100, 100)}%`, background: "linear-gradient(90deg,#16A34A,#86efac)" }} />
                </div>
                <p className="text-xs mt-1.5" style={{ color: "rgba(255,255,255,0.36)" }}>Based on typical daily requirement (~1800 kcal for medium dog)</p>
              </div>
            )}

            {todayMeals.length === 0 ? (
              <div className="dash-card flex flex-col items-center py-14 text-center">
                <Apple size={30} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>No meals logged for today</p>
                <button onClick={() => setShowAddMeal(true)} className="dash-btn dash-btn-primary mt-4"><Plus size={13} /> Log Meal</button>
              </div>
            ) : (
              <div className="space-y-3">
                {todayMeals.sort((a, b) => a.time.localeCompare(b.time)).map(m => (
                  <div key={m.id} className="dash-card p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg" style={{ background: "rgba(22,163,74,0.1)" }}>🍽️</div>
                      <div>
                        <div className="font-semibold text-sm text-white">{m.food}</div>
                        <div className="text-xs flex flex-wrap gap-2 mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>
                          {m.time && <span><Clock size={10} className="inline mr-0.5" />{m.time}</span>}
                          <span>{m.amount}{m.unit}</span>
                          {m.calories && <span className="font-medium text-emerald-500">{m.calories} kcal</span>}
                          {m.brand && <span>{m.brand}</span>}
                          <span className="px-1.5 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.04)" }}>{m.type}</span>
                        </div>
                        {m.notes && <p className="text-xs mt-0.5 italic" style={{ color: "rgba(255,255,255,0.36)" }}>{m.notes}</p>}
                      </div>
                    </div>
                    <button onClick={() => saveMeals(meals.filter(x => x.id !== m.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10 flex-shrink-0">
                      <Trash2 size={11} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {petMeals.filter(m => m.date !== today).length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs uppercase tracking-wide font-semibold mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Previous Days</h3>
                <div className="space-y-2">
                  {Array.from(new Set(petMeals.filter(m => m.date !== today).map(m => m.date))).sort((a, b) => b.localeCompare(a)).slice(0, 5).map(date => {
                    const dayMeals = petMeals.filter(m => m.date === date);
                    const dayCal = dayMeals.reduce((s, m) => s + (parseFloat(m.calories) || 0), 0);
                    return (
                      <div key={date} className="dash-card p-3 flex items-center justify-between">
                        <span className="text-sm font-medium text-white">{fmtDate(date)}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{dayMeals.length} meals</span>
                          {dayCal > 0 && <span className="text-xs font-semibold" style={{ color: "#16A34A" }}>{dayCal} kcal</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── AI FOOD CHECK ──────────────────────────────────────── */}
        {tab === "aifood" && (
          <div>
            <div className="mb-5">
              <h2 className="font-heading italic text-white mb-1" style={{ fontSize: "1.3rem" }}>AI Food Check</h2>
              <p className="font-body text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                Analyze food for {petName} — identify safety concerns, allergy conflicts and nutritional notes.
              </p>
            </div>

            <div className="liquid-glass rounded-xl p-4 mb-5 flex items-start gap-3" style={{ borderLeft: "3px solid rgba(251,191,36,0.4)" }}>
              <AlertTriangle size={13} style={{ color: "#fbbf24", flexShrink: 0, marginTop: 1 }} />
              <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
                This tool provides educational information only. It does not replace veterinary nutritional guidance. Always verify food safety with your veterinarian, especially for pets with health conditions.
              </p>
            </div>

            <div className="liquid-glass rounded-2xl p-5 mb-4">
              <h3 className="font-body text-sm font-semibold text-white mb-3">Quick Food Safety Search</h3>
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.36)" }} />
                <input className="dash-input pl-9" placeholder={`Search food for ${petName}...`} value={safetySearch} onChange={e => setSafetySearch(e.target.value)} />
              </div>
              {safetySearch && (
                <div className="space-y-2">
                  {petSafety.filter(s => s.food.toLowerCase().includes(safetySearch.toLowerCase())).length > 0 ? (
                    petSafety.filter(s => s.food.toLowerCase().includes(safetySearch.toLowerCase())).map(s => (
                      <div key={s.id} className="liquid-glass rounded-xl p-3 flex items-start gap-2">
                        <span style={{ fontSize: 16 }}>{s.risk === "toxic" ? "🚫" : s.risk === "caution" ? "⚠️" : "✅"}</span>
                        <div>
                          <span className="font-body text-sm font-medium text-white">{s.food}</span>
                          {s.notes && <p className="font-body text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>{s.notes}</p>}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="font-body text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                      No entries for &quot;{safetySearch}&quot; in {petName}&apos;s database. Add it in the Food Safety tab.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* AI Nutrition Specialist */}
            <div className="mt-5">
              {(() => {
                // Usa buildRichPetContext para contexto enriquecido
                const petId = activePetId;
                return (
                  <>
                    <AIChatPanel specialty="nutrition" petId={petId} defaultExpanded={true} />
                    <div className="mt-3">
                      <AIChatPanel specialty="weight_condition" petId={petId} defaultExpanded={false} />
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* ── FEEDING PLAN ───────────────────────────────────────── */}
        {tab === "feedingplan" && (
          <FeedingPlanTab activePetId={activePetId} petName={petName} />
        )}

        {/* ── FOOD SAFETY ─────────────────────────────────────────── */}
        {tab === "safety" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base text-white">Food Safety Database</h2>
              <button onClick={() => { setSafetyForm({ petId: activePetId, food: "", species: "DOG", risk: "safe", notes: "", date: today }); setShowAddSafety(true); }} className="dash-btn dash-btn-primary text-xs py-2 px-4">
                <Plus size={13} /> Add Food
              </button>
            </div>

            <div className="relative mb-4">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.36)" }} />
              <input className="dash-input pl-9" placeholder="Search foods..." value={safetySearch} onChange={e => setSafetySearch(e.target.value)} />
            </div>

            <div className="liquid-glass rounded-xl p-4 mb-4 flex items-start gap-2" style={{ borderLeft: "3px solid rgba(217,119,6,0.4)" }}>
              <Info size={14} style={{ color: "#fbbf24", flexShrink: 0, marginTop: 1 }} />
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
                This database contains food safety notes specific to each pet. Always verify with your veterinarian before introducing new foods.
              </p>
            </div>

            {petSafety.filter(s => !safetySearch || s.food.toLowerCase().includes(safetySearch.toLowerCase())).length === 0 ? (
              <div className="dash-card flex flex-col items-center py-14 text-center">
                <Scale size={30} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>No food safety entries yet</p>
                <button onClick={() => setShowAddSafety(true)} className="dash-btn dash-btn-primary mt-4"><Plus size={13} /> Add Food</button>
              </div>
            ) : (
              <div className="space-y-3">
                {petSafety.filter(s => !safetySearch || s.food.toLowerCase().includes(safetySearch.toLowerCase())).map(s => (
                  <div key={s.id} className="dash-card p-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-base" style={{ background: s.risk === "toxic" ? "rgba(248,113,113,0.12)" : s.risk === "caution" ? "rgba(251,191,36,0.12)" : "rgba(52,211,153,0.12)" }}>
                        {s.risk === "toxic" ? "🚫" : s.risk === "caution" ? "⚠️" : "✅"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-white">{s.food}</span>
                          <RiskBadge risk={s.risk} />
                        </div>
                        {s.notes && <p className="text-xs mt-1 leading-relaxed" style={{ color: "rgba(255,255,255,0.62)" }}>{s.notes}</p>}
                        <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.36)" }}>Added {fmtDate(s.date)}</span>
                      </div>
                    </div>
                    <button onClick={() => saveSafety(safety.filter(x => x.id !== s.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10 flex-shrink-0">
                      <Trash2 size={11} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── DIET HISTORY ─────────────────────────────────────────── */}
        {tab === "history" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base text-white">Diet Change History</h2>
              <button onClick={() => { setChangeForm({ petId: activePetId, date: today, from: "", to: "", reason: "" }); setShowAddChange(true); }} className="dash-btn dash-btn-primary text-xs py-2 px-4">
                <Plus size={13} /> Log Change
              </button>
            </div>
            {petDietChanges.length === 0 ? (
              <div className="dash-card flex flex-col items-center py-14 text-center">
                <TrendingUp size={30} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>No diet changes recorded</p>
                <button onClick={() => setShowAddChange(true)} className="dash-btn dash-btn-primary mt-4"><Plus size={13} /> Log Change</button>
              </div>
            ) : (
              <div className="space-y-3">
                {[...petDietChanges].sort((a, b) => b.date.localeCompare(a.date)).map(dc => (
                  <div key={dc.id} className="dash-card p-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.36)" }}>{fmtDate(dc.date)}</span>
                      <div className="flex items-center gap-2 flex-wrap text-sm mt-2">
                        <span style={{ color: "rgba(255,255,255,0.62)" }}>{dc.from}</span>
                        <span style={{ color: "rgba(255,255,255,0.36)" }}>→</span>
                        <span className="font-medium text-white">{dc.to}</span>
                      </div>
                      {dc.reason && <p className="text-xs mt-1.5 italic" style={{ color: "rgba(255,255,255,0.36)" }}>Reason: {dc.reason}</p>}
                    </div>
                    <button onClick={() => saveDietChanges(dietChanges.filter(x => x.id !== dc.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10 flex-shrink-0">
                      <Trash2 size={11} className="text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── WATER INTAKE ─────────────────────────────────────────── */}
        {tab === "water" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base text-white">Water Intake Log</h2>
              <button onClick={() => { setWaterForm({ amount: "", date: today }); setShowAddWater(true); }} className="dash-btn dash-btn-primary text-xs py-2 px-4">
                <Plus size={13} /> Log Water
              </button>
            </div>

            <div className="dash-card p-5 mb-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white">Today&apos;s Hydration</span>
                <span className="text-xl font-bold" style={{ color: "#2563EB" }}>{todayWater?.amount || 0} ml</span>
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(((parseFloat(todayWater?.amount || "0")) / 1000) * 100, 100)}%`, background: "linear-gradient(90deg,#2563EB,#93c5fd)" }} />
              </div>
              <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.36)" }}>Recommended daily intake: ~1000 ml (medium dog)</p>
            </div>

            <div className="space-y-2">
              {water.filter(w => w.petId === activePetId).sort((a, b) => b.date.localeCompare(a.date)).map(w => (
                <div key={w.id} className="dash-card p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(37,99,235,0.12)" }}>
                      <Droplets size={13} style={{ color: "#60a5fa" }} />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-white">{w.amount} ml</span>
                      <span className="text-xs ml-3" style={{ color: "rgba(255,255,255,0.36)" }}>{fmtDate(w.date)}</span>
                    </div>
                  </div>
                  <button onClick={() => saveWater(water.filter(x => x.id !== w.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10">
                    <Trash2 size={11} className="text-red-400" />
                  </button>
                </div>
              ))}
              {water.filter(w => w.petId === activePetId).length === 0 && (
                <div className="dash-card p-10 text-center">
                  <Droplets size={28} style={{ color: "rgba(255,255,255,0.36)" }} className="mx-auto mb-2" />
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.36)" }}>No water intake logged</p>
                  <button onClick={() => setShowAddWater(true)} className="dash-btn dash-btn-primary mt-3"><Plus size={13} /> Log Water</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── ADD MEAL MODAL ─────────────────────────────────────────── */}
      {showAddMeal && (
        <Modal title="Log Meal" onClose={() => setShowAddMeal(false)}>
          <div className="px-6 py-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Food Name *</label>
              <input className="dash-input" placeholder="e.g. Royal Canin Medium Adult" value={mealForm.food} onChange={e => setMealForm(f => ({ ...f, food: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Brand</label>
                <input className="dash-input" placeholder="Royal Canin" value={mealForm.brand} onChange={e => setMealForm(f => ({ ...f, brand: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Type</label>
                <select className="dash-select" value={mealForm.type} onChange={e => setMealForm(f => ({ ...f, type: e.target.value }))}>
                  {["Dry Kibble", "Wet Food", "Raw", "Homemade", "Treats", "Supplement", "Other"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Amount *</label>
                <input type="number" className="dash-input" placeholder="250" value={mealForm.amount} onChange={e => setMealForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Unit</label>
                <select className="dash-select" value={mealForm.unit} onChange={e => setMealForm(f => ({ ...f, unit: e.target.value }))}>
                  {["g", "kg", "cups", "oz", "cans"].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Calories</label>
                <input type="number" className="dash-input" placeholder="875" value={mealForm.calories} onChange={e => setMealForm(f => ({ ...f, calories: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Time</label>
                <input type="time" className="dash-input" value={mealForm.time} onChange={e => setMealForm(f => ({ ...f, time: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Date</label>
                <input type="date" className="dash-input" value={mealForm.date} onChange={e => setMealForm(f => ({ ...f, date: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Notes</label>
              <input className="dash-input" placeholder="Any observations..." value={mealForm.notes} onChange={e => setMealForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddMeal(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => { if (mealForm.food) { saveMeals([...meals, { ...mealForm, id: Date.now().toString() }]); setShowAddMeal(false); } }} className="dash-btn dash-btn-primary" disabled={!mealForm.food}>Log Meal</button>
          </div>
        </Modal>
      )}

      {/* ── ADD WATER MODAL ─────────────────────────────────────────── */}
      {showAddWater && (
        <Modal title="Log Water Intake" onClose={() => setShowAddWater(false)}>
          <div className="px-6 py-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Amount (ml) *</label>
              <input type="number" className="dash-input" placeholder="500" value={waterForm.amount} onChange={e => setWaterForm(f => ({ ...f, amount: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Date</label>
              <input type="date" className="dash-input" value={waterForm.date} onChange={e => setWaterForm(f => ({ ...f, date: e.target.value }))} />
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddWater(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => { if (waterForm.amount) { saveWater([...water, { petId: activePetId, ...waterForm, id: Date.now().toString() }]); setShowAddWater(false); } }} className="dash-btn dash-btn-primary" disabled={!waterForm.amount}>Log Water</button>
          </div>
        </Modal>
      )}

      {/* ── ADD SAFETY MODAL ────────────────────────────────────────── */}
      {showAddSafety && (
        <Modal title="Add Food Safety Entry" onClose={() => setShowAddSafety(false)}>
          <div className="px-6 py-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Food Name *</label>
              <input className="dash-input" placeholder="e.g. Grapes, Chocolate" value={safetyForm.food} onChange={e => setSafetyForm(f => ({ ...f, food: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Risk Level *</label>
              <select className="dash-select" value={safetyForm.risk} onChange={e => setSafetyForm(f => ({ ...f, risk: e.target.value as FoodSafetyEntry["risk"] }))}>
                <option value="safe">✅ Safe</option>
                <option value="caution">⚠️ Caution</option>
                <option value="toxic">🚫 Toxic / Dangerous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Notes / Explanation</label>
              <textarea className="dash-input resize-none" rows={3} placeholder="Explain the risk or safety details..." value={safetyForm.notes} onChange={e => setSafetyForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddSafety(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => { if (safetyForm.food) { saveSafety([...safety, { ...safetyForm, id: Date.now().toString() }]); setShowAddSafety(false); } }} className="dash-btn dash-btn-primary" disabled={!safetyForm.food}>Add Entry</button>
          </div>
        </Modal>
      )}

      {/* ── ADD DIET CHANGE MODAL ────────────────────────────────────── */}
      {showAddChange && (
        <Modal title="Log Diet Change" onClose={() => setShowAddChange(false)}>
          <div className="px-6 py-4 space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Previous Diet *</label>
              <input className="dash-input" placeholder="What was the pet eating before?" value={changeForm.from} onChange={e => setChangeForm(f => ({ ...f, from: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>New Diet *</label>
              <input className="dash-input" placeholder="New food / brand / diet type" value={changeForm.to} onChange={e => setChangeForm(f => ({ ...f, to: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Date of Change</label>
              <input type="date" className="dash-input" value={changeForm.date} onChange={e => setChangeForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Reason</label>
              <input className="dash-input" placeholder="Vet recommendation, allergy, etc." value={changeForm.reason} onChange={e => setChangeForm(f => ({ ...f, reason: e.target.value }))} />
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAddChange(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => { if (changeForm.from && changeForm.to) { saveDietChanges([...dietChanges, { ...changeForm, id: Date.now().toString() }]); setShowAddChange(false); } }} className="dash-btn dash-btn-primary" disabled={!changeForm.from || !changeForm.to}>Log Change</button>
          </div>
        </Modal>
      )}
    </PettoPageLayout>
  );
}
