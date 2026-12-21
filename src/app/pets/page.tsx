"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import PetNfcTag from "@/components/ui/PetNfcTag";
import {
  Plus, Edit2, Trash2, X, Camera,
  Heart, Weight, AlertCircle, Pill, Shield, Stethoscope,
  Info
} from "lucide-react";

/* ── Types ──────────────────────────────────────────────────────── */
interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  sex: string;
  birthDate: string;
  weight: string;
  height: string;
  color: string;
  characteristics: string;
  microchip: string;
  allergies: string;
  conditions: string;
  insurance: string;
  medications: string;
  photoUrl: string;
  healthStatus: "good" | "attention" | "critical";
  /* ── Extended profile fields ── */
  bodyCondition: string;
  activityLevel: string;
  dietType: string;
  foodRestrictions: string;
  neuteredStatus: string;
  reproductiveStatus: string;
  reproductiveHistory: string;
  behaviorNotes: string;
  previousSurgeries: string;
  chronicConditions: string;
  vaccinationStatus: string;
  dentalStatus: string;
  exerciseRoutine: string;
}

const EXTENDED_DEFAULTS = {
  bodyCondition: "", activityLevel: "", dietType: "", foodRestrictions: "",
  neuteredStatus: "", reproductiveStatus: "", reproductiveHistory: "",
  behaviorNotes: "", previousSurgeries: "", chronicConditions: "",
  vaccinationStatus: "", dentalStatus: "", exerciseRoutine: "",
};

const SEED_PETS: Pet[] = [
  {
    id: "1", name: "Luna", species: "DOG", breed: "Golden Retriever", sex: "FEMALE",
    birthDate: "2020-03-15", weight: "28", height: "55", color: "Golden",
    characteristics: "Very friendly, loves water, gets along with children",
    microchip: "985141002345678", allergies: "Chicken protein",
    conditions: "Mild hip dysplasia", insurance: "PetPlan Gold",
    medications: "Fish oil supplement (daily)", photoUrl: "", healthStatus: "good",
    ...EXTENDED_DEFAULTS,
    bodyCondition: "Ideal", activityLevel: "Active", neuteredStatus: "Yes — Spayed",
    vaccinationStatus: "Up to Date", dentalStatus: "Good", dietType: "Dry kibble",
  },
  {
    id: "2", name: "Thor", species: "DOG", breed: "Labrador Retriever", sex: "MALE",
    birthDate: "2019-07-22", weight: "34", height: "60", color: "Black",
    characteristics: "Active, energetic, needs daily exercise",
    microchip: "985141009876543", allergies: "",
    conditions: "", insurance: "PetSafe Basic",
    medications: "Heartguard Plus (monthly)", photoUrl: "", healthStatus: "good",
    ...EXTENDED_DEFAULTS,
    bodyCondition: "Ideal", activityLevel: "Highly Active", neuteredStatus: "Yes — Neutered",
    vaccinationStatus: "Up to Date", dietType: "Dry kibble", exerciseRoutine: "2 long walks/day",
  },
  {
    id: "3", name: "Mel", species: "CAT", breed: "Siamese Mix", sex: "FEMALE",
    birthDate: "2021-11-05", weight: "4.2", height: "28", color: "Cream & Brown",
    characteristics: "Calm indoors, curious, dislikes loud noises",
    microchip: "985141005554321", allergies: "Dairy",
    conditions: "Chronic rhinitis", insurance: "",
    medications: "Antihistamine as needed", photoUrl: "", healthStatus: "attention",
    ...EXTENDED_DEFAULTS,
    bodyCondition: "Ideal", activityLevel: "Low", neuteredStatus: "Yes — Spayed",
    vaccinationStatus: "Up to Date", foodRestrictions: "Dairy-free", dietType: "Wet food",
  },
  {
    id: "4", name: "Simba", species: "CAT", breed: "Maine Coon", sex: "MALE",
    birthDate: "2018-02-10", weight: "7.8", height: "35", color: "Brown Tabby",
    characteristics: "Large build, gentle temperament, very vocal",
    microchip: "", allergies: "",
    conditions: "Dental disease (monitored)", insurance: "FelineCare Premium",
    medications: "Dental gel (daily)", photoUrl: "", healthStatus: "attention",
    ...EXTENDED_DEFAULTS,
    bodyCondition: "Above Ideal", activityLevel: "Low", neuteredStatus: "Yes — Neutered",
    vaccinationStatus: "Due Soon", dentalStatus: "Dental Disease", dietType: "Dry kibble",
  },
];

/* ── Helpers ────────────────────────────────────────────────────── */
function calcAge(birthDate: string): string {
  if (!birthDate) return "—";
  const birth = new Date(birthDate);
  const now = new Date();
  const years = now.getFullYear() - birth.getFullYear();
  const months = now.getMonth() - birth.getMonth();
  const totalMonths = years * 12 + months;
  if (totalMonths < 12) return `${totalMonths}mo`;
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  return m > 0 ? `${y}y ${m}mo` : `${y}y`;
}

function statusColor(s: Pet["healthStatus"]) {
  if (s === "good") return "status-good";
  if (s === "attention") return "status-warn";
  return "status-alert";
}

function statusLabel(s: Pet["healthStatus"]) {
  if (s === "good") return "Saudável";
  if (s === "attention") return "Atenção";
  return "Crítico";
}

const EMPTY: Omit<Pet, "id"> = {
  name: "", species: "DOG", breed: "", sex: "MALE",
  birthDate: "", weight: "", height: "", color: "",
  characteristics: "", microchip: "", allergies: "",
  conditions: "", insurance: "", medications: "",
  photoUrl: "", healthStatus: "good",
  bodyCondition: "", activityLevel: "", dietType: "", foodRestrictions: "",
  neuteredStatus: "", reproductiveStatus: "", reproductiveHistory: "",
  behaviorNotes: "", previousSurgeries: "", chronicConditions: "",
  vaccinationStatus: "", dentalStatus: "", exerciseRoutine: "",
};

/* ── Modal ──────────────────────────────────────────────────────── */
function PetModal({
  pet, onSave, onClose,
}: { pet: Partial<Pet>; onSave: (p: Omit<Pet, "id">) => void; onClose: () => void; }) {
  const [form, setForm] = useState<Omit<Pet, "id">>({ ...EMPTY, ...pet });

  const set = (k: keyof Omit<Pet, "id">, v: string) => setForm(f => ({ ...f, [k]: v }));

  const Field = ({ label, k, type = "text", placeholder = "" }: { label: string; k: keyof Omit<Pet, "id">; type?: string; placeholder?: string }) => (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>{label}</label>
      <input type={type} className="dash-input" value={form[k] as string} onChange={e => set(k, e.target.value)} placeholder={placeholder} />
    </div>
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <h2 className="text-base font-semibold" style={{ color: "#ffffff" }}>
            {(pet as Pet).id ? "Editar Pet" : "Adicionar Pet"}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]">
            <X size={16} style={{ color: "rgba(255,255,255,0.36)" }} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Photo placeholder */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.04)", border: "1.5px dashed rgba(0,0,0,0.15)" }}>
              <Camera size={22} style={{ color: "rgba(255,255,255,0.36)" }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: "#ffffff" }}>Pet Photo</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Upload or enter URL</p>
              <input className="dash-input mt-2 text-xs" placeholder="https://..." value={form.photoUrl} onChange={e => set("photoUrl", e.target.value)} />
            </div>
          </div>

          {/* Basic info */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name *" k="name" placeholder="Luna" />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Species *</label>
              <select className="dash-select" value={form.species} onChange={e => set("species", e.target.value)}>
                <option value="DOG">Dog</option>
                <option value="CAT">Cat</option>
                <option value="RABBIT">Rabbit</option>
                <option value="BIRD">Bird</option>
                <option value="FISH">Fish</option>
                <option value="RODENT">Rodent</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <Field label="Breed" k="breed" placeholder="Golden Retriever" />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Sex</label>
              <select className="dash-select" value={form.sex} onChange={e => set("sex", e.target.value)}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="UNKNOWN">Unknown</option>
              </select>
            </div>
            <Field label="Birth Date" k="birthDate" type="date" />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Health Status</label>
              <select className="dash-select" value={form.healthStatus} onChange={e => set("healthStatus", e.target.value as Pet["healthStatus"])}>
                <option value="good">Saudável</option>
                <option value="attention">Atenção necessária</option>
                <option value="critical">Crítico</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Weight (kg)" k="weight" type="number" placeholder="28" />
            <Field label="Height (cm)" k="height" type="number" placeholder="55" />
            <Field label="Color / Coat" k="color" placeholder="Golden" />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Physical Characteristics</label>
            <textarea className="dash-input resize-none" rows={2} value={form.characteristics} onChange={e => set("characteristics", e.target.value)} placeholder="Describe distinctive features..." />
          </div>

          <Field label="Microchip ID" k="microchip" placeholder="985141002345678" />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Allergies</label>
              <textarea className="dash-input resize-none" rows={2} value={form.allergies} onChange={e => set("allergies", e.target.value)} placeholder="Chicken, dairy..." />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Conditions</label>
              <textarea className="dash-input resize-none" rows={2} value={form.conditions} onChange={e => set("conditions", e.target.value)} placeholder="Hip dysplasia, rhinitis..." />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Insurance Provider" k="insurance" placeholder="PetPlan Gold" />
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Active Medications</label>
              <textarea className="dash-input resize-none" rows={2} value={form.medications} onChange={e => set("medications", e.target.value)} placeholder="Fish oil (daily)..." />
            </div>
          </div>

          {/* ── Extended profile ── */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 16 }}>
            <p className="font-body text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.4)" }}>Extended Profile</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Body Condition</label>
                <select className="dash-select" value={form.bodyCondition} onChange={e => set("bodyCondition", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Underweight","Below Ideal","Ideal","Above Ideal","Overweight"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Activity Level</label>
                <select className="dash-select" value={form.activityLevel} onChange={e => set("activityLevel", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Sedentary","Low","Moderate","Active","Highly Active"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Neutered / Spayed</label>
                <select className="dash-select" value={form.neuteredStatus} onChange={e => set("neuteredStatus", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Yes — Spayed","Yes — Neutered","No — Intact","Unknown"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Reproductive Status</label>
                <select className="dash-select" value={form.reproductiveStatus} onChange={e => set("reproductiveStatus", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Unknown","Not Applicable","Not Pregnant","Possible Pregnancy","Vet Confirmed Pregnant","Lactating","In Heat / Estrus"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Vaccination Status</label>
                <select className="dash-select" value={form.vaccinationStatus} onChange={e => set("vaccinationStatus", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Up to Date","Due Soon","Overdue","Unknown"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Dental Status</label>
                <select className="dash-select" value={form.dentalStatus} onChange={e => set("dentalStatus", e.target.value)}>
                  <option value="">— Select —</option>
                  {["Good","Mild Plaque","Moderate Tartar","Dental Disease","Unknown"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Diet Type</label>
                <input className="dash-input" placeholder="Dry kibble, raw, wet..." value={form.dietType} onChange={e => set("dietType", e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Food Restrictions</label>
                <input className="dash-input" placeholder="Grain-free, limited ingredient..." value={form.foodRestrictions} onChange={e => set("foodRestrictions", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Exercise Routine</label>
                <input className="dash-input" placeholder="2 walks/day, 30 min..." value={form.exerciseRoutine} onChange={e => set("exerciseRoutine", e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Chronic Conditions</label>
                <input className="dash-input" placeholder="Diabetes, arthritis..." value={form.chronicConditions} onChange={e => set("chronicConditions", e.target.value)} />
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Previous Surgeries</label>
              <input className="dash-input" placeholder="Spay 2023, cruciate repair 2022..." value={form.previousSurgeries} onChange={e => set("previousSurgeries", e.target.value)} />
            </div>

            <div className="mt-3">
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Behavior Notes</label>
              <textarea className="dash-input resize-none" rows={2} value={form.behaviorNotes} onChange={e => set("behaviorNotes", e.target.value)} placeholder="Fear of thunder, separation anxiety, etc." />
            </div>

            <div className="mt-3">
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Reproductive History</label>
              <textarea className="dash-input resize-none" rows={2} value={form.reproductiveHistory} onChange={e => set("reproductiveHistory", e.target.value)} placeholder="Number of litters, last heat, mating dates..." />
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3 justify-end">
          <button onClick={onClose} className="dash-btn dash-btn-secondary">Cancel</button>
          <button
            onClick={() => { if (form.name.trim()) onSave(form); }}
            className="dash-btn dash-btn-primary"
            disabled={!form.name.trim()}
          >
            {(pet as Pet).id ? "Salvar Alterações" : "Adicionar Pet"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Profile Detail ─────────────────────────────────────────────── */
function PetProfile({ pet, onEdit, onClose }: { pet: Pet; onEdit: () => void; onClose: () => void }) {
  const InfoRow = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) =>
    value ? (
      <div className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ background: "rgba(255,255,255,0.04)" }}>
          <Icon size={13} style={{ color: "rgba(255,255,255,0.36)" }} />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "rgba(255,255,255,0.36)" }}>{label}</div>
          <div className="text-sm mt-0.5" style={{ color: "#ffffff" }}>{value}</div>
        </div>
      </div>
    ) : null;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        {/* Header */}
        <div className="relative rounded-t-[20px] overflow-hidden" style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="px-6 pt-6 pb-4 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.06)" }}>
                {pet.photoUrl
                  ? <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover rounded-2xl" />
                  : <span>{pet.species === "CAT" ? "🐱" : "🐶"}</span>}
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: "#ffffff" }}>{pet.name}</h2>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{pet.breed || pet.species}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`status-badge ${statusColor(pet.healthStatus)}`}>{statusLabel(pet.healthStatus)}</span>
                  {pet.microchip && <span className="status-badge status-info">Microchipado</span>}
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.07]">
              <X size={16} style={{ color: "rgba(255,255,255,0.36)" }} />
            </button>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-px mx-6 mb-5 rounded-xl overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
            {[
              { label: "Age", value: calcAge(pet.birthDate) },
              { label: "Weight", value: pet.weight ? `${pet.weight} kg` : "—" },
              { label: "Sex", value: pet.sex === "MALE" ? "Male" : pet.sex === "FEMALE" ? "Female" : "—" },
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center py-3" style={{ background: "rgba(255,255,255,0.03)" }}>
                <span className="font-heading italic text-white" style={{ fontSize: "1.05rem" }}>{s.value}</span>
                <span className="font-body" style={{ fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(255,255,255,0.36)" }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="px-6 py-2 max-h-72 overflow-y-auto">
          <InfoRow icon={Info} label="Characteristics" value={pet.characteristics} />
          <InfoRow icon={Weight} label="Height" value={pet.height ? `${pet.height} cm` : ""} />
          <InfoRow icon={Info} label="Color / Coat" value={pet.color} />
          <InfoRow icon={Shield} label="Microchip ID" value={pet.microchip} />
          <InfoRow icon={AlertCircle} label="Allergies" value={pet.allergies} />
          <InfoRow icon={Stethoscope} label="Medical Conditions" value={pet.conditions} />
          <InfoRow icon={Heart} label="Insurance" value={pet.insurance} />
          <InfoRow icon={Pill} label="Active Medications" value={pet.medications} />
        </div>

        <div className="px-6 py-4 flex gap-3 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <button onClick={onClose} className="dash-btn dash-btn-secondary flex-1">Fechar</button>
          <button onClick={onEdit} className="dash-btn dash-btn-primary flex-1">
            <Edit2 size={14} /> Editar Perfil
          </button>
        </div>
        {/* NFC & QR section */}
        <div className="px-6 pb-6">
          <PetNfcTag petId={pet.id} petName={pet.name} />
        </div>
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editPet, setEditPet] = useState<Pet | null>(null);
  const [viewPet, setViewPet] = useState<Pet | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterSpecies, setFilterSpecies] = useState("ALL");

  // Load from localStorage or seed
  useEffect(() => {
    const stored = localStorage.getItem("petto_pets");
    setPets(stored ? JSON.parse(stored) : SEED_PETS);
  }, []);

  const save = (list: Pet[]) => { setPets(list); localStorage.setItem("petto_pets", JSON.stringify(list)); };

  const handleAdd = (data: Omit<Pet, "id">) => {
    const next = [...pets, { ...data, id: Date.now().toString() }];
    save(next); setShowAdd(false);
  };

  const handleEdit = (data: Omit<Pet, "id">) => {
    if (!editPet) return;
    const next = pets.map(p => p.id === editPet.id ? { ...data, id: editPet.id } : p);
    save(next); setEditPet(null); setViewPet(null);
  };

  const handleDelete = (id: string) => { save(pets.filter(p => p.id !== id)); setDeleteId(null); setViewPet(null); };

  const displayed = filterSpecies === "ALL" ? pets : pets.filter(p => p.species === filterSpecies);
  const dogs = pets.filter(p => p.species === "DOG").length;
  const cats = pets.filter(p => p.species === "CAT").length;
  const needsAttention = pets.filter(p => p.healthStatus !== "good").length;

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-7xl mx-auto">

        {/* ── Header ──────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2.2rem,5vw,3.5rem)", lineHeight: 1.05, letterSpacing: "-0.02em" }}>My Pets</h1>
            <p className="font-body mt-1.5" style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9rem" }}>{pets.length} registered {pets.length === 1 ? "pet" : "pets"}</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="liquid-glass rounded-full font-body font-medium text-white flex items-center gap-2 glass-hover focus-ring self-start sm:self-auto" style={{ padding: "10px 22px", fontSize: "0.875rem" }}>
            <Plus size={15} /> Add Pet
          </button>
        </div>

        {/* ── Stats ───────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
          {[
            { label: "Total Pets", value: pets.length, icon: "🐾" },
            { label: "Dogs", value: dogs, icon: "🐶" },
            { label: "Cats", value: cats, icon: "🐱" },
            { label: "Needs Attention", value: needsAttention, icon: "⚠️", warn: needsAttention > 0 },
          ].map(s => (
            <div key={s.label} className="liquid-glass rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{s.icon}</span>
                {s.warn && s.value > 0 && <span className="status-badge status-warn">{s.value}</span>}
              </div>
              <div className="font-heading italic text-white" style={{ fontSize: "1.75rem" }}>{s.value}</div>
              <div className="font-body text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Filter ──────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {["ALL", "DOG", "CAT", "RABBIT", "BIRD", "OTHER"].map(sp => (
            <button
              key={sp}
              onClick={() => setFilterSpecies(sp)}
              className="font-body font-medium rounded-full transition-all focus-ring"
              style={{
                padding: "6px 16px", fontSize: "0.8rem",
                background: filterSpecies === sp ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)",
                color: filterSpecies === sp ? "#fff" : "rgba(255,255,255,0.5)",
                border: `1px solid ${filterSpecies === sp ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}`,
              }}
            >
              {sp === "ALL" ? "All" : sp.charAt(0) + sp.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* ── Pet Cards ───────────────────────────────────────── */}
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-5xl mb-5">🐾</span>
            <h3 className="font-heading italic text-white mb-2" style={{ fontSize: "1.6rem" }}>No pets yet</h3>
            <p className="font-body mb-6" style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9rem" }}>Add your first pet to get started</p>
            <button onClick={() => setShowAdd(true)} className="liquid-glass rounded-full font-body text-white flex items-center gap-2 glass-hover" style={{ padding: "10px 22px", fontSize: "0.875rem" }}><Plus size={14} /> Add Pet</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayed.map(pet => (
              <div key={pet.id} className="liquid-glass rounded-2xl overflow-hidden group cursor-pointer hover:bg-white/[0.04] transition-all" onClick={() => setViewPet(pet)}>
                {/* Card top */}
                <div className="h-32 flex items-center justify-center relative" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <span className="text-5xl opacity-60">{pet.species === "CAT" ? "🐱" : "🐶"}</span>
                  {pet.photoUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={pet.photoUrl} alt={pet.name} className="absolute inset-0 w-full h-full object-cover" />
                  )}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={e => { e.stopPropagation(); setEditPet(pet); }} className="w-7 h-7 rounded-full liquid-glass flex items-center justify-center hover:bg-white/10">
                      <Edit2 size={12} className="text-white" />
                    </button>
                    <button onClick={e => { e.stopPropagation(); setDeleteId(pet.id); }} className="w-7 h-7 rounded-full liquid-glass flex items-center justify-center hover:bg-white/10">
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Card body */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-heading italic text-white" style={{ fontSize: "1.15rem" }}>{pet.name}</h3>
                    <span className={`status-badge ${statusColor(pet.healthStatus)}`}>{statusLabel(pet.healthStatus)}</span>
                  </div>
                  <p className="font-body text-xs mb-3" style={{ color: "rgba(255,255,255,0.38)" }}>{pet.breed || pet.species}</p>

                  <div className="grid grid-cols-3 gap-1 text-center">
                    {[
                      { label: "Age", value: calcAge(pet.birthDate) },
                      { label: "Weight", value: pet.weight ? `${pet.weight}kg` : "—" },
                      { label: "Sex", value: pet.sex === "MALE" ? "M" : pet.sex === "FEMALE" ? "F" : "?" },
                    ].map(s => (
                      <div key={s.label} className="rounded-lg py-1.5" style={{ background: "rgba(255,255,255,0.04)" }}>
                        <div className="font-body text-xs font-semibold text-white">{s.value}</div>
                        <div className="font-body" style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.35)" }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {(pet.allergies || pet.conditions) && (
                    <div className="mt-3 flex items-center gap-1.5">
                      <AlertCircle size={11} className="text-amber-500 flex-shrink-0" />
                      <span className="font-body truncate" style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.38)" }}>
                        {pet.allergies || pet.conditions}
                      </span>
                    </div>
                  )}

                  {pet.medications && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <Pill size={11} style={{ color: "rgba(255,255,255,0.38)", flexShrink: 0 }} />
                      <span className="font-body truncate" style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.38)" }}>{pet.medications}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Add card */}
            <button
              onClick={() => setShowAdd(true)}
              className="liquid-glass rounded-2xl flex flex-col items-center justify-center min-h-[220px] glass-hover transition-colors group"
              style={{ border: "1.5px dashed rgba(255,255,255,0.1)" }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" style={{ background: "rgba(255,255,255,0.05)" }}>
                <Plus size={20} style={{ color: "rgba(255,255,255,0.4)" }} />
              </div>
              <span className="font-body text-sm" style={{ color: "rgba(255,255,255,0.38)" }}>Add New Pet</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Modals ──────────────────────────────────────────────── */}
      {showAdd && <PetModal pet={{}} onSave={handleAdd} onClose={() => setShowAdd(false)} />}
      {editPet && <PetModal pet={editPet} onSave={handleEdit} onClose={() => setEditPet(null)} />}
      {viewPet && !editPet && (
        <PetProfile pet={viewPet} onEdit={() => { setEditPet(viewPet); }} onClose={() => setViewPet(null)} />
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal-panel" style={{ maxWidth: 380 }}>
            <div className="p-6">
              <h3 className="font-heading italic text-white mb-2" style={{ fontSize: "1.3rem" }}>Delete Pet</h3>
              <p className="font-body text-sm mb-5" style={{ color: "rgba(255,255,255,0.55)" }}>
                Are you sure? This will permanently remove this pet and all their records.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="dash-btn dash-btn-secondary flex-1">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="dash-btn dash-btn-danger flex-1">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PettoPageLayout>
  );
}
