"use client";

import { useState, useEffect, useRef } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Plus, X, Trash2, Download, Eye, FileText, Syringe,
  Pill, Shield, CreditCard, Search, Upload
} from "lucide-react";

type DocCategory = "MEDICAL" | "VACCINATION" | "PRESCRIPTION" | "EXAM" | "INSURANCE" | "IDENTIFICATION" | "OTHER";

interface Document {
  id: string; petId: string; petName: string; name: string;
  category: DocCategory; date: string; size: string;
  status: "active" | "expired" | "archived"; notes: string; fileUrl: string;
}

const CAT_CONFIG: Record<DocCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  MEDICAL: { label: "Medical Record", icon: FileText, color: "#2563EB", bg: "#EFF6FF" },
  VACCINATION: { label: "Vaccination", icon: Syringe, color: "#16A34A", bg: "#F0FDF4" },
  PRESCRIPTION: { label: "Prescription", icon: Pill, color: "#9333EA", bg: "#FAF5FF" },
  EXAM: { label: "Exam Result", icon: FileText, color: "#D97706", bg: "#FFFBEB" },
  INSURANCE: { label: "Insurance", icon: CreditCard, color: "#0891B2", bg: "#ECFEFF" },
  IDENTIFICATION: { label: "Identification", icon: Shield, color: "#EC4899", bg: "#FDF2F8" },
  OTHER: { label: "Other", icon: FileText, color: "#6B7280", bg: "#F3F4F6" },
};

const PETS = [{ id: "1", name: "Luna" }, { id: "2", name: "Thor" }, { id: "3", name: "Mel" }, { id: "4", name: "Simba" }];

const SEED_DOCS: Document[] = [
  { id: "d1", petId: "1", petName: "Luna", name: "Annual Checkup Report — June 2026", category: "MEDICAL", date: "2026-06-10", size: "248 KB", status: "active", notes: "Complete physical examination results", fileUrl: "" },
  { id: "d2", petId: "1", petName: "Luna", name: "V8 Vaccine Certificate", category: "VACCINATION", date: "2026-06-10", size: "124 KB", status: "active", notes: "Valid until June 2027", fileUrl: "" },
  { id: "d3", petId: "1", petName: "Luna", name: "Rabies Certificate 2026", category: "VACCINATION", date: "2026-01-15", size: "98 KB", status: "active", notes: "Valid until January 2027", fileUrl: "" },
  { id: "d4", petId: "1", petName: "Luna", name: "Blood Panel Results — May 2026", category: "EXAM", date: "2026-05-20", size: "312 KB", status: "active", notes: "ALT slightly elevated, recheck in 60 days", fileUrl: "" },
  { id: "d5", petId: "1", petName: "Luna", name: "Fish Oil Supplement Prescription", category: "PRESCRIPTION", date: "2026-01-01", size: "56 KB", status: "active", notes: "Dr. Ana Lima — daily dosing", fileUrl: "" },
  { id: "d6", petId: "1", petName: "Luna", name: "PetPlan Gold Insurance Policy", category: "INSURANCE", date: "2025-03-01", size: "420 KB", status: "active", notes: "Policy renews March 2027", fileUrl: "" },
  { id: "d7", petId: "2", petName: "Thor", name: "V10 Vaccine Certificate", category: "VACCINATION", date: "2026-05-15", size: "115 KB", status: "active", notes: "Valid until May 2027", fileUrl: "" },
  { id: "d8", petId: "2", petName: "Thor", name: "Ear Infection Treatment Notes", category: "MEDICAL", date: "2026-07-01", size: "180 KB", status: "active", notes: "7-day otic drops prescribed", fileUrl: "" },
  { id: "d9", petId: "2", petName: "Thor", name: "Microchip Registration — 985141009876543", category: "IDENTIFICATION", date: "2019-09-01", size: "72 KB", status: "active", notes: "Registered with national database", fileUrl: "" },
  { id: "d10", petId: "3", petName: "Mel", name: "Rhinitis Management Plan", category: "MEDICAL", date: "2026-07-05", size: "145 KB", status: "active", notes: "Antihistamine renewal included", fileUrl: "" },
  { id: "d11", petId: "3", petName: "Mel", name: "Feline Triple Vaccine Certificate", category: "VACCINATION", date: "2026-03-10", size: "108 KB", status: "active", notes: "FeLV/FIV — valid until March 2027", fileUrl: "" },
  { id: "d12", petId: "4", petName: "Simba", name: "Dental Cleaning Report — April 2026", category: "MEDICAL", date: "2026-04-15", size: "225 KB", status: "active", notes: "Grade 2 dental disease — follow-up Oct 2026", fileUrl: "" },
  { id: "d13", petId: "4", petName: "Simba", name: "FelineCare Premium Insurance", category: "INSURANCE", date: "2024-08-01", size: "395 KB", status: "active", notes: "Annual renewal due August 2027", fileUrl: "" },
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

export default function RecordsPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [search, setSearch] = useState("");
  const [filterPet, setFilterPet] = useState("ALL");
  const [filterCat, setFilterCat] = useState<DocCategory | "ALL">("ALL");
  const [showAdd, setShowAdd] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [addForm, setAddForm] = useState<Omit<Document, "id">>({
    petId: "1", petName: "Luna", name: "", category: "MEDICAL", date: "",
    size: "", status: "active", notes: "", fileUrl: "",
  });
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    setDocs(JSON.parse(localStorage.getItem("petto_records") || "null") || SEED_DOCS);
  }, []);

  const save = (v: Document[]) => { setDocs(v); localStorage.setItem("petto_records", JSON.stringify(v)); };

  const filtered = docs.filter(d => {
    if (filterPet !== "ALL" && d.petId !== filterPet) return false;
    if (filterCat !== "ALL" && d.category !== filterCat) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.notes.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  function fmtDate(d: string) {
    if (!d) return "—";
    return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  const catCounts: Partial<Record<DocCategory | "ALL", number>> = { ALL: docs.length };
  (Object.keys(CAT_CONFIG) as DocCategory[]).forEach(k => { catCounts[k] = docs.filter(d => d.category === k).length; });

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Records</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Documents, certificates and medical files</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="dash-btn dash-btn-primary self-start sm:self-auto"><Plus size={15} /> Upload Document</button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Documents", value: docs.length, icon: "📄" },
            { label: "Medical Records", value: catCounts.MEDICAL || 0, icon: "🏥" },
            { label: "Vaccination", value: catCounts.VACCINATION || 0, icon: "💉" },
            { label: "Insurance", value: catCounts.INSURANCE || 0, icon: "🛡️" },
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
            <input className="dash-input pl-9" placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="dash-select" style={{ width: "auto", minWidth: 130 }} value={filterPet} onChange={e => setFilterPet(e.target.value)}>
            <option value="ALL">All Pets</option>
            {PETS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {([["ALL", "All"], ...Object.entries(CAT_CONFIG).map(([k, v]) => [k, v.label])] as [string, string][]).map(([k, l]) => (
            <button key={k} onClick={() => setFilterCat(k as DocCategory | "ALL")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{ background: filterCat === k ? "#111" : "var(--bg-card)", color: filterCat === k ? "#fff" : "var(--text-secondary)", border: `1px solid ${filterCat === k ? "transparent" : "var(--border-card)"}` }}>
              {l}
              {catCounts[k as DocCategory | "ALL"] !== undefined && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: filterCat === k ? "rgba(255,255,255,0.2)" : "var(--bg-app)" }}>
                  {catCounts[k as DocCategory | "ALL"]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Documents list */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <FileText size={32} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
            <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>No documents found</p>
            <button onClick={() => setShowAdd(true)} className="dash-btn dash-btn-primary mt-3"><Plus size={13} /> Upload Document</button>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(doc => {
              const cfg = CAT_CONFIG[doc.category];
              const Icon = cfg.icon;
              return (
                <div key={doc.id} className="dash-card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg }}>
                    <Icon size={17} style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm truncate" style={{ color: "#ffffff" }}>{doc.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                      {doc.status === "expired" && <span className="status-badge status-alert">Expired</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{fmtDate(doc.date)}</span>
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>🐾 {doc.petName}</span>
                      {doc.size && <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{doc.size}</span>}
                      {doc.notes && <span className="text-xs italic truncate" style={{ color: "rgba(255,255,255,0.36)" }}>{doc.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/[0.04]" title="View">
                      <Eye size={14} style={{ color: "rgba(255,255,255,0.36)" }} />
                    </button>
                    <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/[0.04]" title="Download">
                      <Download size={14} style={{ color: "rgba(255,255,255,0.36)" }} />
                    </button>
                    <button onClick={() => save(docs.filter(d => d.id !== doc.id))} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50" title="Delete">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload modal */}
      {showAdd && (
        <Modal title="Upload Document" onClose={() => setShowAdd(false)}>
          <div className="px-6 py-4 space-y-3">
            {/* File drop zone */}
            <div
              className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer hover:bg-black/[0.01] transition-colors"
              style={{ borderColor: "rgba(0,0,0,0.1)" }}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={22} className="mx-auto mb-2" style={{ color: "rgba(255,255,255,0.36)" }} />
              <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>{fileName || "Click to select a file"}</p>
              <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.36)" }}>PDF, JPG, PNG — up to 20MB</p>
              <input ref={fileRef} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e => {
                const f = e.target.files?.[0];
                if (f) { setFileName(f.name); setAddForm(v => ({ ...v, name: v.name || f.name, size: `${(f.size / 1024).toFixed(0)} KB` })); }
              }} />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Document Name *</label>
              <input className="dash-input" placeholder="e.g. Rabies Certificate 2026" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Pet</label>
                <select className="dash-select" value={addForm.petId} onChange={e => { const p = PETS.find(x => x.id === e.target.value); setAddForm(f => ({ ...f, petId: e.target.value, petName: p?.name || "" })); }}>
                  {PETS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Category</label>
                <select className="dash-select" value={addForm.category} onChange={e => setAddForm(f => ({ ...f, category: e.target.value as DocCategory }))}>
                  {(Object.keys(CAT_CONFIG) as DocCategory[]).map(k => <option key={k} value={k}>{CAT_CONFIG[k].label}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Date</label>
              <input type="date" className="dash-input" value={addForm.date} onChange={e => setAddForm(f => ({ ...f, date: e.target.value }))} />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Notes</label>
              <input className="dash-input" placeholder="Optional notes about this document" value={addForm.notes} onChange={e => setAddForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => setShowAdd(false)} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={() => {
              if (addForm.name) {
                save([...docs, { ...addForm, id: Date.now().toString() }]);
                setShowAdd(false); setFileName("");
              }
            }} className="dash-btn dash-btn-primary" disabled={!addForm.name}>Upload</button>
          </div>
        </Modal>
      )}
    </PettoPageLayout>
  );
}
