"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Plus, X, Trash2, Edit2, ChevronLeft, ChevronRight,
  Syringe, Pill, Stethoscope, Apple, FileText, Scissors, Bell, Calendar
} from "lucide-react";

type EventCategory = "CONSULTATION" | "VACCINE" | "MEDICATION" | "NUTRITION" | "EXAM" | "GROOMING" | "OTHER";

interface CalendarEvent {
  id: string; petId: string; petName: string; title: string;
  category: EventCategory; date: string; time: string;
  notes: string; isRecurring: boolean; reminder: boolean;
}

const CAT_CONFIG: Record<EventCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  CONSULTATION: { label: "Consultation", icon: Stethoscope, color: "#2563EB", bg: "#EFF6FF" },
  VACCINE: { label: "Vaccine", icon: Syringe, color: "#16A34A", bg: "#F0FDF4" },
  MEDICATION: { label: "Medication", icon: Pill, color: "#9333EA", bg: "#FAF5FF" },
  NUTRITION: { label: "Nutrition", icon: Apple, color: "#D97706", bg: "#FFFBEB" },
  EXAM: { label: "Exam", icon: FileText, color: "#0891B2", bg: "#ECFEFF" },
  GROOMING: { label: "Grooming", icon: Scissors, color: "#EC4899", bg: "#FDF2F8" },
  OTHER: { label: "Other", icon: Calendar, color: "#6B7280", bg: "#F3F4F6" },
};

const PETS = [{ id: "1", name: "Luna" }, { id: "2", name: "Thor" }, { id: "3", name: "Mel" }, { id: "4", name: "Simba" }];

const SEED_EVENTS: CalendarEvent[] = [
  { id: "c1", petId: "1", petName: "Luna", title: "Annual Checkup", category: "CONSULTATION", date: "2026-10-05", time: "09:00", notes: "Dr. Ana Lima — VetCare", isRecurring: false, reminder: true },
  { id: "c2", petId: "1", petName: "Luna", title: "Bordetella Vaccine", category: "VACCINE", date: "2026-08-20", time: "10:00", notes: "Due August 2026", isRecurring: false, reminder: true },
  { id: "c3", petId: "2", petName: "Thor", title: "Heartguard Plus", category: "MEDICATION", date: "2026-10-01", time: "08:00", notes: "Monthly heartworm prevention", isRecurring: true, reminder: true },
  { id: "c4", petId: "2", petName: "Thor", title: "V10 Booster", category: "VACCINE", date: "2027-05-15", time: "11:00", notes: "Annual booster — Dr. Carlos Mota", isRecurring: false, reminder: true },
  { id: "c5", petId: "3", petName: "Mel", title: "Rhinitis Follow-up", category: "CONSULTATION", date: "2026-10-10", time: "14:30", notes: "Dr. Fátima Silva — FelliVet", isRecurring: false, reminder: false },
  { id: "c6", petId: "4", petName: "Simba", title: "Dental Recheck", category: "CONSULTATION", date: "2026-10-15", time: "10:00", notes: "6-month dental follow-up", isRecurring: false, reminder: true },
  { id: "c7", petId: "1", petName: "Luna", title: "Grooming Session", category: "GROOMING", date: "2026-09-28", time: "09:30", notes: "Bath, trim and nail clip", isRecurring: false, reminder: false },
  { id: "c8", petId: "2", petName: "Thor", title: "Blood Panel", category: "EXAM", date: "2026-10-20", time: "08:00", notes: "Fasting required — 12h before", isRecurring: false, reminder: true },
];

function fmtDate(d: string) {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function isPast(d: string) { return d ? new Date(d) < new Date() : false; }

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [view, setView] = useState<"month" | "list">("list");
  const [filterPet, setFilterPet] = useState("ALL");
  const [filterCat, setFilterCat] = useState<EventCategory | "ALL">("ALL");
  const [showAdd, setShowAdd] = useState(false);
  const [editEvent, setEditEvent] = useState<CalendarEvent | null>(null);
  const [calDate, setCalDate] = useState(new Date());
  const [form, setForm] = useState<Omit<CalendarEvent, "id">>({
    petId: "1", petName: "Luna", title: "", category: "CONSULTATION", date: "",
    time: "", notes: "", isRecurring: false, reminder: true,
  });

  useEffect(() => {
    setEvents(JSON.parse(localStorage.getItem("petto_calendar") || "null") || SEED_EVENTS);
  }, []);

  const save = (v: CalendarEvent[]) => { setEvents(v); localStorage.setItem("petto_calendar", JSON.stringify(v)); };

  const filtered = events.filter(e => {
    if (filterPet !== "ALL" && e.petId !== filterPet) return false;
    if (filterCat !== "ALL" && e.category !== filterCat) return false;
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date));

  const upcoming = filtered.filter(e => !isPast(e.date));
  const past = filtered.filter(e => isPast(e.date));

  const handleSave = () => {
    if (!form.title || !form.date) return;
    const petName = PETS.find(p => p.id === form.petId)?.name || form.petId;
    if (editEvent) {
      save(events.map(e => e.id === editEvent.id ? { ...form, id: editEvent.id, petName } : e));
      setEditEvent(null);
    } else {
      save([...events, { ...form, id: Date.now().toString(), petName }]);
    }
    setShowAdd(false);
  };

  // Calendar month view
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = (date: number) => {
    const d = `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
    return filtered.filter(e => e.date === d);
  };

  const openEdit = (ev: CalendarEvent) => {
    setForm({ petId: ev.petId, petName: ev.petName, title: ev.title, category: ev.category, date: ev.date, time: ev.time, notes: ev.notes, isRecurring: ev.isRecurring, reminder: ev.reminder });
    setEditEvent(ev);
    setShowAdd(true);
  };

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Calendar</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Appointments, vaccines, medications & care schedule</p>
          </div>
          <div className="flex gap-2">
            <div className="flex p-0.5 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-card)" }}>
              {(["list", "month"] as const).map(v => (
                <button key={v} onClick={() => setView(v)} className="px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all"
                  style={{ background: view === v ? "#111" : "transparent", color: view === v ? "#fff" : "var(--text-secondary)" }}>
                  {v}
                </button>
              ))}
            </div>
            <button onClick={() => { setForm({ petId: "1", petName: "Luna", title: "", category: "CONSULTATION", date: "", time: "", notes: "", isRecurring: false, reminder: true }); setEditEvent(null); setShowAdd(true); }} className="dash-btn dash-btn-primary"><Plus size={15} /> Add Event</button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <select className="dash-select" style={{ width: "auto", minWidth: 120 }} value={filterPet} onChange={e => setFilterPet(e.target.value)}>
            <option value="ALL">All Pets</option>
            {PETS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className="dash-select" style={{ width: "auto", minWidth: 140 }} value={filterCat} onChange={e => setFilterCat(e.target.value as EventCategory | "ALL")}>
            <option value="ALL">All Categories</option>
            {(Object.keys(CAT_CONFIG) as EventCategory[]).map(k => <option key={k} value={k}>{CAT_CONFIG[k].label}</option>)}
          </select>
        </div>

        {/* ── MONTH VIEW ────────────────────────────────────────── */}
        {view === "month" && (
          <div className="dash-card overflow-hidden">
            {/* Month nav */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <button onClick={() => setCalDate(new Date(year, month - 1, 1))} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.04]"><ChevronLeft size={16} /></button>
              <span className="font-semibold text-sm" style={{ color: "#ffffff" }}>{MONTHS[month]} {year}</span>
              <button onClick={() => setCalDate(new Date(year, month + 1, 1))} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.04]"><ChevronRight size={16} /></button>
            </div>
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              {DAYS.map(d => <div key={d} className="text-center py-2 text-[11px] font-semibold uppercase" style={{ color: "rgba(255,255,255,0.36)" }}>{d}</div>)}
            </div>
            {/* Calendar grid */}
            <div className="grid grid-cols-7">
              {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} className="h-20 border-r border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayEvents = eventsByDate(day);
                const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
                return (
                  <div key={day} className="h-20 p-1 border-r border-b overflow-hidden" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mb-1 ${isToday ? "bg-black text-white" : ""}`} style={{ color: isToday ? "#fff" : "var(--text-secondary)" }}>{day}</div>
                    {dayEvents.slice(0, 2).map(ev => {
                      const cfg = CAT_CONFIG[ev.category];
                      return <div key={ev.id} className="text-[9px] px-1 py-0.5 rounded mb-0.5 truncate" style={{ background: cfg.bg, color: cfg.color }}>{ev.petName}: {ev.title}</div>;
                    })}
                    {dayEvents.length > 2 && <div className="text-[9px]" style={{ color: "rgba(255,255,255,0.36)" }}>+{dayEvents.length - 2}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── LIST VIEW ─────────────────────────────────────────── */}
        {view === "list" && (
          <div className="space-y-6">
            {/* Upcoming */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Upcoming Events ({upcoming.length})</h3>
              {upcoming.length === 0 ? (
                <div className="dash-card p-8 text-center">
                  <Calendar size={28} style={{ color: "rgba(255,255,255,0.36)" }} className="mx-auto mb-2" />
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.36)" }}>No upcoming events</p>
                  <button onClick={() => setShowAdd(true)} className="dash-btn dash-btn-primary mt-3"><Plus size={13} /> Add Event</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {upcoming.map(ev => {
                    const cfg = CAT_CONFIG[ev.category];
                    const Icon = cfg.icon;
                    return (
                      <div key={ev.id} className="dash-card p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg }}>
                          <Icon size={17} style={{ color: cfg.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm" style={{ color: "#ffffff" }}>{ev.title}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                            {ev.isRecurring && <span className="status-badge status-info">Recurring</span>}
                            {ev.reminder && <Bell size={11} style={{ color: "rgba(255,255,255,0.36)" }} />}
                          </div>
                          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                            <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>{fmtDate(ev.date)} {ev.time && `at ${ev.time}`}</span>
                            <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>🐾 {ev.petName}</span>
                            {ev.notes && <span className="text-xs italic truncate" style={{ color: "rgba(255,255,255,0.36)" }}>{ev.notes}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button onClick={() => openEdit(ev)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/[0.04]"><Edit2 size={13} style={{ color: "rgba(255,255,255,0.36)" }} /></button>
                          <button onClick={() => save(events.filter(e => e.id !== ev.id))} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50"><Trash2 size={13} className="text-red-400" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Past */}
            {past.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Past Events</h3>
                <div className="space-y-2">
                  {past.slice().reverse().map(ev => {
                    const cfg = CAT_CONFIG[ev.category];
                    const Icon = cfg.icon;
                    return (
                      <div key={ev.id} className="dash-card p-3 flex items-center gap-3 opacity-60">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: cfg.bg }}>
                          <Icon size={14} style={{ color: cfg.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-sm" style={{ color: "#ffffff" }}>{ev.title}</span>
                          <span className="text-xs ml-2" style={{ color: "rgba(255,255,255,0.36)" }}>{fmtDate(ev.date)} · {ev.petName}</span>
                        </div>
                        <button onClick={() => save(events.filter(e => e.id !== ev.id))} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 flex-shrink-0"><Trash2 size={11} className="text-red-400" /></button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showAdd && (
        <Modal title={editEvent ? "Edit Event" : "Add Event"} onClose={() => { setShowAdd(false); setEditEvent(null); }}>
          <div className="px-6 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Pet</label>
                <select className="dash-select" value={form.petId} onChange={e => setForm(f => ({ ...f, petId: e.target.value }))}>
                  {PETS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Category</label>
                <select className="dash-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as EventCategory }))}>
                  {(Object.keys(CAT_CONFIG) as EventCategory[]).map(k => <option key={k} value={k}>{CAT_CONFIG[k].label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Title *</label>
              <input className="dash-input" placeholder="Event title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Date *</label>
                <input type="date" className="dash-input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Time</label>
                <input type="time" className="dash-input" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Notes</label>
              <input className="dash-input" placeholder="Vet name, location, instructions..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: "rgba(255,255,255,0.62)" }}>
                <input type="checkbox" checked={form.isRecurring} onChange={e => setForm(f => ({ ...f, isRecurring: e.target.checked }))} />
                Recurring
              </label>
              <label className="flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: "rgba(255,255,255,0.62)" }}>
                <input type="checkbox" checked={form.reminder} onChange={e => setForm(f => ({ ...f, reminder: e.target.checked }))} />
                Set Reminder
              </label>
            </div>
          </div>
          <div className="px-6 pb-5 flex gap-3 justify-end border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <button onClick={() => { setShowAdd(false); setEditEvent(null); }} className="dash-btn dash-btn-secondary">Cancel</button>
            <button onClick={handleSave} className="dash-btn dash-btn-primary" disabled={!form.title || !form.date}>
              {editEvent ? "Save Changes" : "Add Event"}
            </button>
          </div>
        </Modal>
      )}
    </PettoPageLayout>
  );
}
