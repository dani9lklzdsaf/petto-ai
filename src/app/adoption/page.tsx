"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Search, X, Plus, MapPin, Heart, Syringe, Shield
} from "lucide-react";

interface AdoptionAnimal {
  id: string; name: string; species: string; breed: string; sex: string;
  age: string; color: string; weight: string; description: string;
  photos: string[]; status: "AVAILABLE" | "RESERVED" | "ADOPTED";
  isVaccinated: boolean; isCastrated: boolean; isMicrochipped: boolean;
  city: string; state: string; organizationName: string; organizationId: string;
  contactName: string; contactPhone: string; personality: string; healthNotes: string;
}

const SEED_ANIMALS: AdoptionAnimal[] = [
  { id: "a1", name: "Bolinha", species: "DOG", breed: "SRD (Mixed)", sex: "MALE", age: "2 years", color: "Brown & White", weight: "12", description: "Bolinha is a joyful, energetic mixed-breed dog who loves outdoor activities. He gets along great with other dogs and children.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: true, isMicrochipped: false, city: "Volta Redonda", state: "RJ", organizationName: "Abrigo Patinhas", organizationId: "o1", contactName: "Maria Santos", contactPhone: "", personality: "Playful, energetic, friendly with kids and other dogs", healthNotes: "V8 vaccine up to date. Healthy and active." },
  { id: "a2", name: "Pérola", species: "CAT", breed: "Domestic Shorthair", sex: "FEMALE", age: "3 years", color: "White & Gray", weight: "4", description: "Pérola is a calm, affectionate cat who loves sunny spots and gentle cuddles. Perfect for quiet homes.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: true, isMicrochipped: false, city: "Volta Redonda", state: "RJ", organizationName: "Lar dos Bichanos", organizationId: "o2", contactName: "Ana Ferreira", contactPhone: "", personality: "Calm, affectionate, independent, good with other cats", healthNotes: "Feline triple vaccine up to date. No known health issues." },
  { id: "a3", name: "Trovão", species: "DOG", breed: "Pit Bull Mix", sex: "MALE", age: "4 years", color: "Gray Brindle", weight: "22", description: "Trovão is a strong, loyal dog who needs an experienced owner. He is highly trainable and extremely loyal once bonded.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: false, isMicrochipped: true, city: "Barra Mansa", state: "RJ", organizationName: "Resgate Animal VR", organizationId: "o3", contactName: "Carlos Lima", contactPhone: "", personality: "Loyal, protective, needs experienced owner, one-dog household", healthNotes: "Healthy, up-to-date on vaccines. Microchipped." },
  { id: "a4", name: "Floquinho", species: "RABBIT", breed: "Holland Lop", sex: "MALE", age: "1 year", color: "White", weight: "2", description: "Floquinho is a tiny, curious Holland Lop rabbit looking for a calm home. He loves vegetables and gentle handling.", photos: [], status: "AVAILABLE", isVaccinated: false, isCastrated: false, isMicrochipped: false, city: "Volta Redonda", state: "RJ", organizationName: "Abrigo Patinhas", organizationId: "o1", contactName: "Maria Santos", contactPhone: "", personality: "Curious, gentle, needs quiet environment", healthNotes: "Healthy. No vaccines required for rabbits in Brazil." },
  { id: "a5", name: "Mel", species: "DOG", breed: "Beagle Mix", sex: "FEMALE", age: "1 year 6 months", color: "Tricolor", weight: "10", description: "Mel is a curious, nose-driven beagle mix who loves sniffing everything. She is house-trained and very social.", photos: [], status: "RESERVED", isVaccinated: true, isCastrated: true, isMicrochipped: false, city: "Volta Redonda", state: "RJ", organizationName: "Lar dos Bichanos", organizationId: "o2", contactName: "Ana Ferreira", contactPhone: "", personality: "Curious, social, loves other dogs, house-trained", healthNotes: "All vaccines up to date. Spayed." },
  { id: "a6", name: "Princesa", species: "CAT", breed: "Persian Mix", sex: "FEMALE", age: "5 years", color: "Cream", weight: "3.8", description: "Princesa is a regal, calm Persian mix who prefers quiet homes. She needs daily brushing but gives gentle affection in return.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: true, isMicrochipped: false, city: "Resende", state: "RJ", organizationName: "Resgate Animal VR", organizationId: "o3", contactName: "Carlos Lima", contactPhone: "", personality: "Calm, regal, prefers quiet adults, needs daily grooming", healthNotes: "Dental cleaning done 2025. Vaccines current." },
  { id: "a7", name: "Rex", species: "DOG", breed: "German Shepherd Mix", sex: "MALE", age: "6 years", color: "Black & Tan", weight: "30", description: "Rex is a noble senior dog who was a guard dog for 5 years. He is trained, calm and looking for his final loving home.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: true, isMicrochipped: true, city: "Barra Mansa", state: "RJ", organizationName: "Resgate Animal VR", organizationId: "o3", contactName: "Carlos Lima", contactPhone: "", personality: "Trained, calm, obedient, good with one person", healthNotes: "Healthy senior. Annual checkup done June 2026." },
  { id: "a8", name: "Pipoca", species: "CAT", breed: "Siamese Mix", sex: "MALE", age: "8 months", color: "Cream & Brown", weight: "2.5", description: "Pipoca is an energetic kitten who plays non-stop. He needs a home with toys, space and patience for his chaotic energy.", photos: [], status: "AVAILABLE", isVaccinated: true, isCastrated: false, isMicrochipped: false, city: "Volta Redonda", state: "RJ", organizationName: "Lar dos Bichanos", organizationId: "o2", contactName: "Ana Ferreira", contactPhone: "", personality: "Hyper, playful, great with other cats, needs stimulation", healthNotes: "First vaccines complete. Neutering scheduled for October 2026." },
];

function statusBadge(status: AdoptionAnimal["status"]) {
  if (status === "AVAILABLE") return <span className="status-badge status-good">Available</span>;
  if (status === "RESERVED") return <span className="status-badge status-warn">Reserved</span>;
  return <span className="status-badge status-neutral">Adopted</span>;
}

function AnimalDetail({ animal, onClose, onApply }: { animal: AdoptionAnimal; onClose: () => void; onApply: () => void }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel" style={{ maxWidth: 600 }}>
        {/* Top */}
        <div className="relative rounded-t-[20px] overflow-hidden h-52 flex items-center justify-center"
          style={{ background: animal.species === "CAT" ? "linear-gradient(135deg,#fef3c7,#fde68a)" : animal.species === "RABBIT" ? "linear-gradient(135deg,#f0fdf4,#bbf7d0)" : "linear-gradient(135deg,#dbeafe,#bfdbfe)" }}>
          <span className="text-7xl">{animal.species === "CAT" ? "🐱" : animal.species === "RABBIT" ? "🐰" : "🐶"}</span>
          <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/70 flex items-center justify-center hover:bg-white"><X size={15} /></button>
        </div>

        <div className="px-6 py-4 overflow-y-auto max-h-[60vh]">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h2 className="text-xl font-bold" style={{ color: "#ffffff" }}>{animal.name}</h2>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{animal.breed} · {animal.age} · {animal.sex === "MALE" ? "Male" : "Female"}</p>
            </div>
            {statusBadge(animal.status)}
          </div>

          {/* Traits */}
          <div className="flex flex-wrap gap-2 my-3">
            {animal.isVaccinated && <span className="status-badge status-good"><Syringe size={10} />Vaccinated</span>}
            {animal.isCastrated && <span className="status-badge status-info"><Shield size={10} />Neutered/Spayed</span>}
            {animal.isMicrochipped && <span className="status-badge status-info">📍 Microchipped</span>}
            <span className="status-badge status-neutral"><MapPin size={10} />{animal.city}, {animal.state}</span>
            {animal.weight && <span className="status-badge status-neutral">⚖️ {animal.weight} kg</span>}
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "rgba(255,255,255,0.36)" }}>About</h4>
              <p style={{ color: "rgba(255,255,255,0.62)" }}>{animal.description}</p>
            </div>
            {animal.personality && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "rgba(255,255,255,0.36)" }}>Personality</h4>
                <p style={{ color: "rgba(255,255,255,0.62)" }}>{animal.personality}</p>
              </div>
            )}
            {animal.healthNotes && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "rgba(255,255,255,0.36)" }}>Health Notes</h4>
                <p style={{ color: "rgba(255,255,255,0.62)" }}>{animal.healthNotes}</p>
              </div>
            )}
            <div className="dash-card p-3" style={{ background: "rgba(255,255,255,0.04)" }}>
              <h4 className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "rgba(255,255,255,0.36)" }}>Organization</h4>
              <p className="font-medium" style={{ color: "#ffffff" }}>{animal.organizationName}</p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{animal.city}, {animal.state}</p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-5 pt-3 flex gap-3 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <button onClick={onClose} className="dash-btn dash-btn-secondary flex-1">Back</button>
          <button
            onClick={onApply}
            className="dash-btn dash-btn-primary flex-1"
            disabled={animal.status !== "AVAILABLE"}
          >
            {animal.status === "AVAILABLE" ? "Start Adoption" : "Not Available"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ApplyModal({ animal, onClose }: { animal: AdoptionAnimal; onClose: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  if (sent) return (
    <div className="modal-overlay">
      <div className="modal-panel max-w-sm p-8 text-center">
        <div className="text-5xl mb-4">🐾</div>
        <h3 className="text-lg font-bold mb-2" style={{ color: "#ffffff" }}>Request Sent!</h3>
        <p className="text-sm mb-5" style={{ color: "rgba(255,255,255,0.62)" }}>Your adoption interest for <strong>{animal.name}</strong> has been submitted to {animal.organizationName}. They will contact you soon.</p>
        <button onClick={onClose} className="dash-btn dash-btn-primary w-full">Close</button>
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <h2 className="text-base font-semibold" style={{ color: "#ffffff" }}>Adopt {animal.name}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]"><X size={16} style={{ color: "rgba(255,255,255,0.36)" }} /></button>
        </div>
        <div className="px-6 py-4 space-y-3">
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>Fill in your details and we will forward your interest to <strong>{animal.organizationName}</strong>.</p>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Full Name *</label><input className="dash-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" /></div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Phone</label><input className="dash-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="(21) 9xxxx-xxxx" /></div>
          </div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Email *</label><input type="email" className="dash-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Message</label><textarea className="dash-input resize-none" rows={3} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Tell the shelter about yourself and your home..." /></div>
        </div>
        <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <button onClick={onClose} className="dash-btn dash-btn-secondary">Cancel</button>
          <button onClick={() => { if (form.name && form.email) setSent(true); }} className="dash-btn dash-btn-primary" disabled={!form.name || !form.email}>Send Interest</button>
        </div>
      </div>
    </div>
  );
}

export default function AdoptionPage() {
  const [animals, setAnimals] = useState<AdoptionAnimal[]>([]);
  const [search, setSearch] = useState("");
  const [filterSpecies, setFilterSpecies] = useState("ALL");
  const [filterSex, setFilterSex] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("AVAILABLE");
  const [filterCity, setFilterCity] = useState("ALL");
  const [selected, setSelected] = useState<AdoptionAnimal | null>(null);
  const [applying, setApplying] = useState<AdoptionAnimal | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<Omit<AdoptionAnimal, "id">>({
    name: "", species: "DOG", breed: "", sex: "MALE", age: "", color: "", weight: "",
    description: "", photos: [], status: "AVAILABLE", isVaccinated: false, isCastrated: false,
    isMicrochipped: false, city: "", state: "RJ", organizationName: "", organizationId: "",
    contactName: "", contactPhone: "", personality: "", healthNotes: "",
  });

  useEffect(() => {
    setAnimals(JSON.parse(localStorage.getItem("petto_adoption") || "null") || SEED_ANIMALS);
  }, []);

  const save = (v: AdoptionAnimal[]) => { setAnimals(v); localStorage.setItem("petto_adoption", JSON.stringify(v)); };

  const cities = ["ALL", ...Array.from(new Set(animals.map(a => a.city)))];
  const filtered = animals.filter(a => {
    if (filterSpecies !== "ALL" && a.species !== filterSpecies) return false;
    if (filterSex !== "ALL" && a.sex !== filterSex) return false;
    if (filterStatus !== "ALL" && a.status !== filterStatus) return false;
    if (filterCity !== "ALL" && a.city !== filterCity) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.breed.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const available = animals.filter(a => a.status === "AVAILABLE").length;
  const reserved = animals.filter(a => a.status === "RESERVED").length;
  const adopted = animals.filter(a => a.status === "ADOPTED").length;

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Adoption</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Find your perfect companion</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="dash-btn dash-btn-primary self-start sm:self-auto"><Plus size={15} /> Add Animal</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[{ label: "Available", value: available, color: "#16A34A", bg: "#F0FDF4" }, { label: "Reserved", value: reserved, color: "#D97706", bg: "#FFFBEB" }, { label: "Adopted", value: adopted, color: "#6B7280", bg: "#F3F4F6" }].map(s => (
            <div key={s.label} className="dash-card p-4 text-center">
              <div className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: s.color }}>{s.value}</div>
              <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.36)" }} />
            <input className="dash-input pl-9" placeholder="Search by name or breed..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {[
              { label: "Species", value: filterSpecies, set: setFilterSpecies, options: [["ALL", "All"], ["DOG", "Dogs"], ["CAT", "Cats"], ["RABBIT", "Rabbits"], ["BIRD", "Birds"], ["OTHER", "Other"]] },
              { label: "Sex", value: filterSex, set: setFilterSex, options: [["ALL", "All"], ["MALE", "Male"], ["FEMALE", "Female"]] },
              { label: "Status", value: filterStatus, set: setFilterStatus, options: [["ALL", "All"], ["AVAILABLE", "Available"], ["RESERVED", "Reserved"], ["ADOPTED", "Adopted"]] },
            ].map(f => (
              <select key={f.label} className="dash-select" style={{ width: "auto", minWidth: 110 }} value={f.value} onChange={e => f.set(e.target.value)}>
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
          </div>
        </div>

        {/* City chips */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {cities.map(c => (
            <button key={c} onClick={() => setFilterCity(c)} className="px-3 py-1 rounded-full text-xs font-medium transition-all"
              style={{ background: filterCity === c ? "#111" : "var(--bg-card)", color: filterCity === c ? "#fff" : "var(--text-secondary)", border: `1px solid ${filterCity === c ? "transparent" : "var(--border-card)"}` }}>
              {c === "ALL" ? "All cities" : c}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <span className="text-4xl mb-3">🔍</span>
            <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>No animals match your filters</p>
            <button onClick={() => { setSearch(""); setFilterSpecies("ALL"); setFilterSex("ALL"); setFilterStatus("AVAILABLE"); setFilterCity("ALL"); }} className="dash-btn dash-btn-secondary mt-3">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(a => (
              <div key={a.id} className="dash-card overflow-hidden cursor-pointer group" onClick={() => setSelected(a)}>
                <div className="h-36 flex items-center justify-center relative"
                  style={{ background: a.species === "CAT" ? "linear-gradient(135deg,#fef3c7,#fde68a)" : a.species === "RABBIT" ? "linear-gradient(135deg,#f0fdf4,#bbf7d0)" : "linear-gradient(135deg,#dbeafe,#bfdbfe)" }}>
                  <span className="text-5xl">{a.species === "CAT" ? "🐱" : a.species === "RABBIT" ? "🐰" : "🐶"}</span>
                  <div className="absolute top-2 left-2">{statusBadge(a.status)}</div>
                  <button className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Heart size={13} /></button>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-0.5">
                    <h3 className="font-semibold text-sm" style={{ color: "#ffffff" }}>{a.name}</h3>
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{a.sex === "MALE" ? "♂" : "♀"}</span>
                  </div>
                  <p className="text-xs mb-2" style={{ color: "rgba(255,255,255,0.36)" }}>{a.breed} · {a.age}</p>
                  <div className="flex items-center gap-1 mb-2">
                    <MapPin size={10} style={{ color: "rgba(255,255,255,0.36)" }} />
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{a.city}, {a.state}</span>
                  </div>
                  <p className="text-xs line-clamp-2 mb-3" style={{ color: "rgba(255,255,255,0.62)" }}>{a.description}</p>
                  <div className="flex gap-1 flex-wrap">
                    {a.isVaccinated && <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "#F0FDF4", color: "#16A34A" }}>Vaccinated</span>}
                    {a.isCastrated && <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "#EFF6FF", color: "#2563EB" }}>Neutered</span>}
                    {a.isMicrochipped && <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "#F5F3FF", color: "#7C3AED" }}>Chipped</span>}
                  </div>
                  <div className="mt-3 pt-3 border-t text-xs font-medium" style={{ borderColor: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.36)" }}>
                    {a.organizationName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && !applying && (
        <AnimalDetail animal={selected} onClose={() => setSelected(null)} onApply={() => { setApplying(selected); setSelected(null); }} />
      )}
      {applying && <ApplyModal animal={applying} onClose={() => setApplying(null)} />}

      {/* Add animal modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal-panel">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <h2 className="text-base font-semibold" style={{ color: "#ffffff" }}>Add Animal for Adoption</h2>
              <button onClick={() => setShowAdd(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]"><X size={16} style={{ color: "rgba(255,255,255,0.36)" }} /></button>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Name *</label><input className="dash-input" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} placeholder="Animal name" /></div>
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Species</label>
                  <select className="dash-select" value={addForm.species} onChange={e => setAddForm(f => ({ ...f, species: e.target.value }))}>
                    {["DOG", "CAT", "RABBIT", "BIRD", "OTHER"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Breed</label><input className="dash-input" value={addForm.breed} onChange={e => setAddForm(f => ({ ...f, breed: e.target.value }))} placeholder="Breed or SRD" /></div>
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Sex</label>
                  <select className="dash-select" value={addForm.sex} onChange={e => setAddForm(f => ({ ...f, sex: e.target.value }))}>
                    <option value="MALE">Male</option><option value="FEMALE">Female</option>
                  </select>
                </div>
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Age</label><input className="dash-input" value={addForm.age} onChange={e => setAddForm(f => ({ ...f, age: e.target.value }))} placeholder="2 years" /></div>
                <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>City</label><input className="dash-input" value={addForm.city} onChange={e => setAddForm(f => ({ ...f, city: e.target.value }))} placeholder="Volta Redonda" /></div>
              </div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Organization *</label><input className="dash-input" value={addForm.organizationName} onChange={e => setAddForm(f => ({ ...f, organizationName: e.target.value }))} placeholder="Shelter or NGO name" /></div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Description</label><textarea className="dash-input resize-none" rows={3} value={addForm.description} onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))} placeholder="Tell us about this animal..." /></div>
              <div className="flex gap-4">
                {[["isVaccinated", "Vaccinated"], ["isCastrated", "Neutered/Spayed"], ["isMicrochipped", "Microchipped"]].map(([k, l]) => (
                  <label key={k} className="flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: "rgba(255,255,255,0.62)" }}>
                    <input type="checkbox" checked={addForm[k as keyof typeof addForm] as boolean} onChange={e => setAddForm(f => ({ ...f, [k]: e.target.checked }))} className="rounded" />
                    {l}
                  </label>
                ))}
              </div>
            </div>
            <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <button onClick={() => setShowAdd(false)} className="dash-btn dash-btn-secondary">Cancel</button>
              <button onClick={() => { if (addForm.name && addForm.organizationName) { save([...animals, { ...addForm, id: Date.now().toString() }]); setShowAdd(false); } }} className="dash-btn dash-btn-primary" disabled={!addForm.name || !addForm.organizationName}>Add Animal</button>
            </div>
          </div>
        </div>
      )}
    </PettoPageLayout>
  );
}
