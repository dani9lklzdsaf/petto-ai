"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Search, X, Plus, MapPin, Mail,
  Clock, Star, Building, Heart, Stethoscope,
  Users, Shield, AtSign
} from "lucide-react";

interface Organization {
  id: string; name: string; type: string; description: string;
  address: string; city: string; state: string;
  phone: string; email: string; website: string; instagram: string;
  hours: string; services: string[]; isVerified: boolean; distance: string;
}

const TYPE_LABELS: Record<string, string> = {
  SHELTER: "Shelter", NGO: "NGO", VET_CLINIC: "Vet Clinic", EMERGENCY_VET: "Emergency Vet",
  PET_SHOP: "Pet Shop", GROOMING: "Grooming", ADOPTION_EVENT: "Adoption Event", OTHER: "Other",
};
const TYPE_ICONS: Record<string, React.ElementType> = {
  SHELTER: Heart, NGO: Users, VET_CLINIC: Stethoscope, EMERGENCY_VET: Stethoscope,
  PET_SHOP: Building, GROOMING: Star, ADOPTION_EVENT: Heart, OTHER: Building,
};
const TYPE_COLORS: Record<string, string> = {
  SHELTER: "#EC4899", NGO: "#7C3AED", VET_CLINIC: "#2563EB", EMERGENCY_VET: "#DC2626",
  PET_SHOP: "#D97706", GROOMING: "#0891B2", ADOPTION_EVENT: "#16A34A", OTHER: "#6B7280",
};
const TYPE_BG: Record<string, string> = {
  SHELTER: "#FDF2F8", NGO: "#F5F3FF", VET_CLINIC: "#EFF6FF", EMERGENCY_VET: "#FEF2F2",
  PET_SHOP: "#FFFBEB", GROOMING: "#ECFEFF", ADOPTION_EVENT: "#F0FDF4", OTHER: "#F9FAFB",
};

const SEED_ORGS: Organization[] = [
  { id: "o1", name: "Abrigo Patinhas", type: "SHELTER", description: "Municipal shelter caring for over 80 abandoned dogs and cats. Focused on adoption, rescue and sterilization.", address: "Rua das Flores, 120", city: "Volta Redonda", state: "RJ", phone: "", email: "patinhas@exemplo.org", website: "", instagram: "@abrigopatinhas", hours: "Mon–Sat 8am–5pm", services: ["Adoption", "Rescue", "Sterilization", "Vaccination"], isVerified: true, distance: "1.2 km" },
  { id: "o2", name: "Lar dos Bichanos", type: "NGO", description: "Non-profit organization dedicated to cat welfare, TNR programs and responsible adoption.", address: "Av. Saudade, 340", city: "Volta Redonda", state: "RJ", phone: "", email: "larbichanos@exemplo.org", website: "", instagram: "@lardosbichanos", hours: "Tue–Sun 9am–6pm", services: ["Cat Adoption", "TNR Program", "Foster Care", "Education"], isVerified: true, distance: "0.8 km" },
  { id: "o3", name: "Resgate Animal VR", type: "NGO", description: "Emergency animal rescue NGO operating 24/7 for abandoned and injured animals in the Médio Paraíba region.", address: "Rua Principal, 55", city: "Barra Mansa", state: "RJ", phone: "", email: "resgate@exemplo.org", website: "", instagram: "@resgateVR", hours: "24/7", services: ["Emergency Rescue", "Rehabilitation", "Adoption", "Donations"], isVerified: true, distance: "18 km" },
  { id: "o4", name: "Clínica VetCare", type: "VET_CLINIC", description: "Full-service veterinary clinic offering consultations, surgery, dentistry, imaging and preventive care.", address: "Rua Médicos, 88", city: "Volta Redonda", state: "RJ", phone: "", email: "contato@vetcare.com.br", website: "vetcare.com.br", instagram: "", hours: "Mon–Fri 8am–8pm, Sat 8am–2pm", services: ["Consultations", "Surgery", "Dentistry", "X-Ray", "Vaccines"], isVerified: true, distance: "2.1 km" },
  { id: "o5", name: "Hospital Vet Sul", type: "EMERGENCY_VET", description: "24-hour veterinary emergency hospital serving Volta Redonda and surrounding municipalities.", address: "Av. Boa Vista, 500", city: "Volta Redonda", state: "RJ", phone: "", email: "", website: "", instagram: "", hours: "24/7", services: ["Emergency", "ICU", "Surgery", "Imaging", "Lab"], isVerified: true, distance: "3.5 km" },
  { id: "o6", name: "Clínica FelliVet", type: "VET_CLINIC", description: "Feline-specialized veterinary clinic with stress-free consultations in a cat-friendly environment.", address: "Rua dos Gatos, 210", city: "Volta Redonda", state: "RJ", phone: "", email: "fellivet@exemplo.com.br", website: "", instagram: "@fellivet", hours: "Mon–Sat 8am–6pm", services: ["Cat Consultations", "Dental Cleaning", "Vaccines", "Microchip"], isVerified: true, distance: "1.8 km" },
  { id: "o7", name: "PetSmart Grooming VR", type: "GROOMING", description: "Professional pet grooming salon offering baths, haircuts, nail trimming and spa treatments for dogs and cats.", address: "Shopping do Vale, Lj 142", city: "Volta Redonda", state: "RJ", phone: "", email: "", website: "", instagram: "@petsmartvr", hours: "Mon–Sat 9am–7pm, Sun 10am–5pm", services: ["Bath & Dry", "Haircut", "Nail Trimming", "Ear Cleaning", "Dental Brush"], isVerified: false, distance: "2.8 km" },
  { id: "o8", name: "Adoção Consciente VR", type: "ADOPTION_EVENT", description: "Monthly adoption fairs held in public parks. Partners with multiple shelters to find homes for animals.", address: "Parque Anel Viário (varies)", city: "Volta Redonda", state: "RJ", phone: "", email: "adocao@exemplo.org", website: "", instagram: "@adocaoVR", hours: "Last Sunday of the month, 9am–2pm", services: ["Adoption Fair", "Microchipping", "Vaccines", "Castration Info"], isVerified: false, distance: "4.0 km" },
];

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <h2 className="text-base font-semibold" style={{ color: "#ffffff" }}>{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06]"><X size={16} style={{ color: "rgba(255,255,255,0.36)" }} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function OrgDetail({ org, onClose }: { org: Organization; onClose: () => void }) {
  const Icon = TYPE_ICONS[org.type] || Building;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel" style={{ maxWidth: 560 }}>
        <div className="px-6 pt-6 pb-4 border-b flex items-start gap-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: TYPE_BG[org.type] }}>
            <Icon size={20} style={{ color: TYPE_COLORS[org.type] }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold" style={{ color: "#ffffff" }}>{org.name}</h2>
              {org.isVerified && <span className="status-badge status-info"><Shield size={9} />Verified</span>}
            </div>
            <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{TYPE_LABELS[org.type]} · {org.city}, {org.state}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.06] flex-shrink-0"><X size={16} style={{ color: "rgba(255,255,255,0.36)" }} /></button>
        </div>
        <div className="px-6 py-4 space-y-4 max-h-[60vh] overflow-y-auto">
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{org.description}</p>

          <div className="grid grid-cols-1 gap-3">
            {org.address && (
              <div className="flex items-start gap-2">
                <MapPin size={14} style={{ color: TYPE_COLORS[org.type], flexShrink: 0, marginTop: 1 }} />
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{org.address}, {org.city}, {org.state}</span>
              </div>
            )}
            {org.hours && (
              <div className="flex items-start gap-2">
                <Clock size={14} style={{ color: TYPE_COLORS[org.type], flexShrink: 0, marginTop: 1 }} />
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{org.hours}</span>
              </div>
            )}
            {org.email && (
              <div className="flex items-center gap-2">
                <Mail size={14} style={{ color: TYPE_COLORS[org.type] }} />
                <a href={`mailto:${org.email}`} className="text-sm hover:underline" style={{ color: "rgba(255,255,255,0.62)" }}>{org.email}</a>
              </div>
            )}
            {org.instagram && (
              <div className="flex items-center gap-2">
                <AtSign size={14} style={{ color: TYPE_COLORS[org.type] }} />
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{org.instagram}</span>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "rgba(255,255,255,0.36)" }}>Services</h4>
            <div className="flex flex-wrap gap-2">
              {org.services.map(s => (
                <span key={s} className="text-xs px-2.5 py-1 rounded-full" style={{ background: TYPE_BG[org.type], color: TYPE_COLORS[org.type] }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="px-6 pb-5 pt-3 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <button onClick={onClose} className="dash-btn dash-btn-secondary w-full">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function NetworkPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [filterCity, setFilterCity] = useState("ALL");
  const [selected, setSelected] = useState<Organization | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<Omit<Organization, "id">>({
    name: "", type: "VET_CLINIC", description: "", address: "", city: "", state: "RJ",
    phone: "", email: "", website: "", instagram: "", hours: "", services: [], isVerified: false, distance: "",
  });
  const [servicesInput, setServicesInput] = useState("");

  useEffect(() => {
    setOrgs(JSON.parse(localStorage.getItem("petto_network") || "null") || SEED_ORGS);
  }, []);

  const save = (v: Organization[]) => { setOrgs(v); localStorage.setItem("petto_network", JSON.stringify(v)); };

  const cities = ["ALL", ...Array.from(new Set(orgs.map(o => o.city)))];
  const types = ["ALL", ...Array.from(new Set(orgs.map(o => o.type)))];

  const filtered = orgs.filter(o => {
    if (filterType !== "ALL" && o.type !== filterType) return false;
    if (filterCity !== "ALL" && o.city !== filterCity) return false;
    if (search && !o.name.toLowerCase().includes(search.toLowerCase()) && !o.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Network</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Vets, shelters, NGOs and pet services near you</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="dash-btn dash-btn-primary self-start sm:self-auto"><Plus size={15} /> Add Organization</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total", value: orgs.length, icon: "🗺️" },
            { label: "Vet Clinics", value: orgs.filter(o => o.type === "VET_CLINIC" || o.type === "EMERGENCY_VET").length, icon: "🏥" },
            { label: "Shelters / NGOs", value: orgs.filter(o => o.type === "SHELTER" || o.type === "NGO").length, icon: "🏠" },
            { label: "Verified", value: orgs.filter(o => o.isVerified).length, icon: "✓" },
          ].map(s => (
            <div key={s.label} className="dash-card p-4">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>{s.value}</div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.36)" }} />
            <input className="dash-input pl-9" placeholder="Search organizations..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Type chips */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {types.map(t => (
            <button key={t} onClick={() => setFilterType(t)} className="px-3 py-1 rounded-full text-xs font-medium transition-all"
              style={{ background: filterType === t ? "#111" : "var(--bg-card)", color: filterType === t ? "#fff" : "var(--text-secondary)", border: `1px solid ${filterType === t ? "transparent" : "var(--border-card)"}` }}>
              {t === "ALL" ? "All Types" : TYPE_LABELS[t] || t}
            </button>
          ))}
        </div>

        {/* City chips */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {cities.map(c => (
            <button key={c} onClick={() => setFilterCity(c)} className="px-3 py-1 rounded-full text-xs font-medium transition-all"
              style={{ background: filterCity === c ? "#555" : "var(--bg-app)", color: filterCity === c ? "#fff" : "var(--text-muted)", border: `1px solid ${filterCity === c ? "transparent" : "var(--border-subtle)"}` }}>
              {c === "ALL" ? "All Cities" : c}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <span className="text-4xl mb-3">🔍</span>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>No organizations match your search</p>
            <button onClick={() => { setSearch(""); setFilterType("ALL"); setFilterCity("ALL"); }} className="dash-btn dash-btn-secondary mt-3">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(org => {
              const Icon = TYPE_ICONS[org.type] || Building;
              return (
                <div key={org.id} className="dash-card p-5 flex flex-col cursor-pointer group hover:shadow-md transition-shadow" onClick={() => setSelected(org)}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: TYPE_BG[org.type] }}>
                      <Icon size={17} style={{ color: TYPE_COLORS[org.type] }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-semibold text-sm truncate" style={{ color: "#ffffff" }}>{org.name}</h3>
                        {org.isVerified && <Shield size={11} style={{ color: "#2563EB", flexShrink: 0 }} />}
                      </div>
                      <span className="text-[11px] px-1.5 py-0.5 rounded-full" style={{ background: TYPE_BG[org.type], color: TYPE_COLORS[org.type] }}>{TYPE_LABELS[org.type]}</span>
                    </div>
                  </div>

                  <p className="text-xs line-clamp-3 mb-3 flex-1" style={{ color: "rgba(255,255,255,0.62)" }}>{org.description}</p>

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={11} style={{ color: "rgba(255,255,255,0.36)" }} />
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{org.city}, {org.state} {org.distance && `· ${org.distance}`}</span>
                    </div>
                    {org.hours && (
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} style={{ color: "rgba(255,255,255,0.36)" }} />
                        <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{org.hours}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t flex flex-wrap gap-1" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    {org.services.slice(0, 3).map(s => (
                      <span key={s} className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.36)" }}>{s}</span>
                    ))}
                    {org.services.length > 3 && <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.36)" }}>+{org.services.length - 3}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selected && <OrgDetail org={selected} onClose={() => setSelected(null)} />}

      {/* Add organization modal */}
      {showAdd && (
        <Modal title="Add Organization" onClose={() => setShowAdd(false)}>
          <div className="px-6 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Name *</label><input className="dash-input" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} placeholder="Organization name" /></div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Type</label>
                <select className="dash-select" value={addForm.type} onChange={e => setAddForm(f => ({ ...f, type: e.target.value }))}>
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Description</label><textarea className="dash-input resize-none" rows={2} value={addForm.description} onChange={e => setAddForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>City</label><input className="dash-input" value={addForm.city} onChange={e => setAddForm(f => ({ ...f, city: e.target.value }))} placeholder="Volta Redonda" /></div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Address</label><input className="dash-input" value={addForm.address} onChange={e => setAddForm(f => ({ ...f, address: e.target.value }))} placeholder="Street, number" /></div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Email</label><input type="email" className="dash-input" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} /></div>
              <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Hours</label><input className="dash-input" value={addForm.hours} onChange={e => setAddForm(f => ({ ...f, hours: e.target.value }))} placeholder="Mon–Fri 8am–6pm" /></div>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Services (comma separated)</label><input className="dash-input" value={servicesInput} onChange={e => setServicesInput(e.target.value)} placeholder="Adoption, Vaccines, Surgery" /></div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAdd(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => {
              if (addForm.name) {
                save([...orgs, { ...addForm, id: Date.now().toString(), services: servicesInput.split(",").map(s => s.trim()).filter(Boolean) }]);
                setShowAdd(false); setServicesInput("");
              }
            }} className="dash-btn dash-btn-primary" disabled={!addForm.name}>Add Organization</button>
          </div>
        </Modal>
      )}
    </PettoPageLayout>
  );
}
