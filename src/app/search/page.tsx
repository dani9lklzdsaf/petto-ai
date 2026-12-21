"use client";

import { useState, useEffect, useRef } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import { Search, X, PawPrint, Heart, Apple, FileText, Brain, MapPin, Clock } from "lucide-react";

interface SearchResult { id: string; type: string; title: string; subtitle: string; href: string; icon: React.ElementType; color: string; bg: string; }

const ALL_DATA: SearchResult[] = [
  // Pets
  { id: "p1", type: "Pet", title: "Luna", subtitle: "Golden Retriever · 6 years · Female", href: "/pets", icon: PawPrint, color: "#D97706", bg: "#FFFBEB" },
  { id: "p2", type: "Pet", title: "Thor", subtitle: "Labrador Retriever · 7 years · Male", href: "/pets", icon: PawPrint, color: "#D97706", bg: "#FFFBEB" },
  { id: "p3", type: "Pet", title: "Mel", subtitle: "Siamese Mix · 4 years · Female", href: "/pets", icon: PawPrint, color: "#D97706", bg: "#FFFBEB" },
  { id: "p4", type: "Pet", title: "Simba", subtitle: "Maine Coon · 8 years · Male", href: "/pets", icon: PawPrint, color: "#D97706", bg: "#FFFBEB" },
  // Health
  { id: "h1", type: "Health", title: "Annual Checkup — Luna", subtitle: "Consultation · June 10, 2026 · Dr. Ana Lima", href: "/health", icon: Heart, color: "#2563EB", bg: "#EFF6FF" },
  { id: "h2", type: "Health", title: "V8 Vaccine — Luna", subtitle: "Vaccination · June 10, 2026", href: "/health", icon: Heart, color: "#16A34A", bg: "#F0FDF4" },
  { id: "h3", type: "Health", title: "Fish Oil Supplement — Luna", subtitle: "Active medication · Daily", href: "/health", icon: Heart, color: "#9333EA", bg: "#FAF5FF" },
  { id: "h4", type: "Health", title: "Dental Cleaning — Simba", subtitle: "Procedure · April 15, 2026", href: "/health", icon: Heart, color: "#0891B2", bg: "#ECFEFF" },
  { id: "h5", type: "Health", title: "Heartguard Plus — Thor", subtitle: "Active medication · Monthly", href: "/health", icon: Heart, color: "#9333EA", bg: "#FAF5FF" },
  // Nutrition
  { id: "n1", type: "Nutrition", title: "Royal Canin Medium Adult — Luna", subtitle: "Dry Kibble · 500g/day · 1750 kcal", href: "/nutrition", icon: Apple, color: "#16A34A", bg: "#F0FDF4" },
  { id: "n2", type: "Nutrition", title: "Grapes — TOXIC for Luna", subtitle: "Food Safety · Risk: Critical", href: "/nutrition", icon: Apple, color: "#DC2626", bg: "#FEF2F2" },
  { id: "n3", type: "Nutrition", title: "Whiskas Ocean Fish — Mel", subtitle: "Wet Food · Dairy-free", href: "/nutrition", icon: Apple, color: "#16A34A", bg: "#F0FDF4" },
  // Documents
  { id: "d1", type: "Document", title: "V8 Vaccine Certificate — Luna", subtitle: "Vaccination certificate · June 2026", href: "/records", icon: FileText, color: "#16A34A", bg: "#F0FDF4" },
  { id: "d2", type: "Document", title: "Blood Panel Results — Luna", subtitle: "Exam result · May 2026 · 312 KB", href: "/records", icon: FileText, color: "#D97706", bg: "#FFFBEB" },
  { id: "d3", type: "Document", title: "PetPlan Gold Insurance — Luna", subtitle: "Insurance policy · Active", href: "/records", icon: FileText, color: "#0891B2", bg: "#ECFEFF" },
  { id: "d4", type: "Document", title: "Dental Cleaning Report — Simba", subtitle: "Medical record · April 2026", href: "/records", icon: FileText, color: "#2563EB", bg: "#EFF6FF" },
  // AI Analyses
  { id: "ai1", type: "AI Analysis", title: "Skin & Coat Analysis — Luna", subtitle: "Hot spot detected · Medium risk", href: "/ai", icon: Brain, color: "#EC4899", bg: "#FDF2F8" },
  { id: "ai2", type: "AI Analysis", title: "Food Safety: Grapes", subtitle: "Critical risk — toxic to dogs", href: "/ai", icon: Brain, color: "#DC2626", bg: "#FEF2F2" },
  // Network
  { id: "net1", type: "Network", title: "Clínica VetCare", subtitle: "Vet Clinic · Volta Redonda, RJ", href: "/network", icon: MapPin, color: "#2563EB", bg: "#EFF6FF" },
  { id: "net2", type: "Network", title: "Abrigo Patinhas", subtitle: "Shelter · Volta Redonda, RJ", href: "/network", icon: MapPin, color: "#EC4899", bg: "#FDF2F8" },
  { id: "net3", type: "Network", title: "Hospital Vet Sul", subtitle: "Emergency Vet · 24/7 · Volta Redonda", href: "/network", icon: MapPin, color: "#DC2626", bg: "#FEF2F2" },
];

const CATEGORIES = ["All", "Pet", "Health", "Nutrition", "Document", "AI Analysis", "Network"] as const;

const RECENT = ["Luna annual checkup", "Royal Canin", "Grapes toxicity", "VetCare clinic", "V8 vaccine"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [filterCat, setFilterCat] = useState<typeof CATEGORIES[number]>("All");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); inputRef.current?.focus(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const results = query.trim()
    ? ALL_DATA.filter(d => {
      const q = query.toLowerCase();
      const matchText = d.title.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q);
      const matchCat = filterCat === "All" || d.type === filterCat;
      return matchText && matchCat;
    })
    : [];

  const grouped: Record<string, SearchResult[]> = {};
  results.forEach(r => { if (!grouped[r.type]) grouped[r.type] = []; grouped[r.type].push(r); });

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: "#ffffff" }}>Search</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.36)" }}>Search across all pets, health records, documents and more</p>
        </div>

        {/* Search input */}
        <div className="relative mb-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.36)" }} />
          <input
            ref={inputRef}
            className="dash-input pl-12 pr-16 text-base py-3"
            style={{ borderRadius: 14 }}
            placeholder="Search pets, health records, food, organizations..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {query && <button onClick={() => setQuery("")} className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-black/[0.08]"><X size={12} style={{ color: "rgba(255,255,255,0.36)" }} /></button>}
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/[0.06] font-mono" style={{ color: "rgba(255,255,255,0.36)" }}>⌘K</kbd>
          </div>
        </div>

        {/* Category filter chips */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{ background: filterCat === c ? "#111" : "var(--bg-card)", color: filterCat === c ? "#fff" : "var(--text-secondary)", border: `1px solid ${filterCat === c ? "transparent" : "var(--border-card)"}` }}>
              {c}
            </button>
          ))}
        </div>

        {/* Empty state / recent */}
        {!query && (
          <div>
            <div className="mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Recent Searches</h3>
              <div className="space-y-1">
                {RECENT.map(r => (
                  <button key={r} onClick={() => setQuery(r)} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-black/[0.03] transition-colors text-left">
                    <Clock size={14} style={{ color: "rgba(255,255,255,0.36)" }} />
                    <span className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{r}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Search Scope</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: "Pets", count: 4, icon: "🐾" }, { label: "Health Records", count: 12, icon: "❤️" },
                  { label: "Nutrition", count: 8, icon: "🍎" }, { label: "Documents", count: 13, icon: "📄" },
                  { label: "AI Analyses", count: 2, icon: "🧠" }, { label: "Organizations", count: 8, icon: "📍" },
                ].map(s => (
                  <div key={s.label} className="dash-card p-3 flex items-center gap-3">
                    <span className="text-xl">{s.icon}</span>
                    <div><div className="text-xs font-medium" style={{ color: "#ffffff" }}>{s.label}</div><div className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{s.count} items</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {query && results.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <Search size={28} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
            <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>No results for &quot;{query}&quot;</p>
            <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.36)" }}>Try different keywords or remove filters</p>
          </div>
        )}

        {query && results.length > 0 && (
          <div className="space-y-5">
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{results.length} result{results.length !== 1 ? "s" : ""} for &quot;{query}&quot;</p>
            {Object.entries(grouped).map(([type, items]) => (
              <div key={type}>
                <h3 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "rgba(255,255,255,0.36)" }}>{type}</h3>
                <div className="space-y-1.5">
                  {items.map(item => {
                    const Icon = item.icon;
                    return (
                      <a key={item.id} href={item.href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/[0.03] transition-colors">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: item.bg }}>
                          <Icon size={15} style={{ color: item.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate" style={{ color: "#ffffff" }}>{item.title}</div>
                          <div className="text-xs truncate" style={{ color: "rgba(255,255,255,0.36)" }}>{item.subtitle}</div>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: item.bg, color: item.color }}>{type}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PettoPageLayout>
  );
}
