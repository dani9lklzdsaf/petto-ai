"use client";

import { useState, useEffect } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Syringe, Pill, Stethoscope, FileText, Apple, Bell, AlertTriangle,
  CheckCircle, Check, Trash2
} from "lucide-react";

type NotifType = "VACCINE" | "MEDICATION" | "APPOINTMENT" | "EXAM" | "NUTRITION" | "DOCUMENT" | "HEALTH_ALERT";

interface Notification { id: string; type: NotifType; title: string; body: string; petName: string; read: boolean; createdAt: string; href: string; }

const TYPE_CONFIG: Record<NotifType, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  VACCINE: { icon: Syringe, color: "#16A34A", bg: "#F0FDF4", label: "Vaccine" },
  MEDICATION: { icon: Pill, color: "#9333EA", bg: "#FAF5FF", label: "Medication" },
  APPOINTMENT: { icon: Stethoscope, color: "#2563EB", bg: "#EFF6FF", label: "Appointment" },
  EXAM: { icon: FileText, color: "#D97706", bg: "#FFFBEB", label: "Exam" },
  NUTRITION: { icon: Apple, color: "#16A34A", bg: "#F0FDF4", label: "Nutrition" },
  DOCUMENT: { icon: FileText, color: "#0891B2", bg: "#ECFEFF", label: "Document" },
  HEALTH_ALERT: { icon: AlertTriangle, color: "#DC2626", bg: "#FEF2F2", label: "Health Alert" },
};

const SEED: Notification[] = [
  { id: "n1", type: "HEALTH_ALERT", title: "ALT elevated — Luna", body: "Blood panel from May 20 showed slightly elevated ALT. Recheck recommended within 60 days.", petName: "Luna", read: false, createdAt: "2026-09-23T09:00:00", href: "/health" },
  { id: "n2", type: "VACCINE", title: "Bordetella vaccine due — Luna", body: "Luna's Bordetella vaccine is due in August 2026. Schedule now to stay on track.", petName: "Luna", read: false, createdAt: "2026-09-20T08:00:00", href: "/health" },
  { id: "n3", type: "APPOINTMENT", title: "Annual checkup coming up — Luna", body: "Luna's annual checkup is scheduled for October 5, 2026 with Dr. Ana Lima at VetCare.", petName: "Luna", read: false, createdAt: "2026-09-19T10:00:00", href: "/calendar" },
  { id: "n4", type: "MEDICATION", title: "Heartguard Plus due — Thor", body: "It's time for Thor's monthly Heartguard Plus dose. Give with food.", petName: "Thor", read: true, createdAt: "2026-09-15T08:00:00", href: "/health" },
  { id: "n5", type: "APPOINTMENT", title: "Rhinitis follow-up — Mel", body: "Mel has a rhinitis follow-up scheduled for October 10, 2026 at FelliVet.", petName: "Mel", read: true, createdAt: "2026-09-10T12:00:00", href: "/calendar" },
  { id: "n6", type: "HEALTH_ALERT", title: "Dental condition monitored — Simba", body: "Simba has Grade 2 dental disease. Next recheck is scheduled for October 15, 2026.", petName: "Simba", read: true, createdAt: "2026-09-08T14:00:00", href: "/health" },
  { id: "n7", type: "NUTRITION", title: "Dairy allergy reminder — Mel", body: "Mel is lactose intolerant. Ensure all food items are dairy-free. Review food safety log.", petName: "Mel", read: true, createdAt: "2026-09-05T09:00:00", href: "/nutrition" },
  { id: "n8", type: "VACCINE", title: "Feline vaccine renewal — Simba", body: "Simba's feline triple vaccine and rabies certificate are due in November 2026.", petName: "Simba", read: true, createdAt: "2026-09-01T10:00:00", href: "/health" },
  { id: "n9", type: "DOCUMENT", title: "Insurance renewal upcoming — Luna", body: "PetPlan Gold for Luna renews in March 2027. Review coverage options in advance.", petName: "Luna", read: true, createdAt: "2026-08-28T11:00:00", href: "/records" },
  { id: "n10", type: "EXAM", title: "Blood panel recheck — Luna", body: "Luna's blood panel recheck should be scheduled around July 20, 2026 (60 days post-exam).", petName: "Luna", read: true, createdAt: "2026-08-20T08:00:00", href: "/health" },
];

function fmtTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type FilterTab = "ALL" | "UNREAD" | NotifType;

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<FilterTab>("ALL");

  useEffect(() => {
    setNotifs(JSON.parse(localStorage.getItem("petto_notifications") || "null") || SEED);
  }, []);

  const save = (v: Notification[]) => { setNotifs(v); localStorage.setItem("petto_notifications", JSON.stringify(v)); };

  const markRead = (id: string) => save(notifs.map(n => n.id === id ? { ...n, read: true } : n));
  const markAllRead = () => save(notifs.map(n => ({ ...n, read: true })));
  const deleteN = (id: string) => save(notifs.filter(n => n.id !== id));

  const filtered = notifs.filter(n => {
    if (filter === "UNREAD") return !n.read;
    if (filter !== "ALL") return n.type === filter;
    return true;
  });

  const unread = notifs.filter(n => !n.read).length;

  const FILTER_TABS: { key: FilterTab; label: string }[] = [
    { key: "ALL", label: "All" },
    { key: "UNREAD", label: `Unread (${unread})` },
    { key: "HEALTH_ALERT", label: "Health Alerts" },
    { key: "VACCINE", label: "Vaccines" },
    { key: "MEDICATION", label: "Medications" },
    { key: "APPOINTMENT", label: "Appointments" },
    { key: "DOCUMENT", label: "Documents" },
  ];

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Notifications</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{unread} unread · {notifs.length} total</p>
          </div>
          {unread > 0 && (
            <button onClick={markAllRead} className="dash-btn dash-btn-secondary text-xs">
              <Check size={13} /> Mark all read
            </button>
          )}
        </div>

        {/* Filter tabs — scrollable */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1" style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}>
          {FILTER_TABS.map(t => (
            <button key={t.key} onClick={() => setFilter(t.key)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap"
              style={{ background: filter === t.key ? "#111" : "var(--bg-card)", color: filter === t.key ? "#fff" : "var(--text-secondary)", border: `1px solid ${filter === t.key ? "transparent" : "var(--border-card)"}` }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Notifications */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <Bell size={30} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-3" />
            <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>No notifications</p>
            <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.36)" }}>You&apos;re all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(n => {
              const cfg = TYPE_CONFIG[n.type];
              const Icon = cfg.icon;
              return (
                <div
                  key={n.id}
                  className="dash-card p-4 flex items-start gap-4 cursor-pointer"
                  style={{ background: n.read ? "var(--bg-card)" : "#FAFAF8", borderLeft: n.read ? undefined : `3px solid ${cfg.color}` }}
                  onClick={() => markRead(n.id)}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: cfg.bg }}>
                    <Icon size={17} style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm" style={{ color: "#ffffff" }}>{n.title}</span>
                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />}
                      <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                    </div>
                    <p className="text-xs leading-relaxed mt-1" style={{ color: "rgba(255,255,255,0.62)" }}>{n.body}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.36)" }}>🐾 {n.petName}</span>
                      <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.36)" }}>{fmtTime(n.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!n.read && (
                      <button onClick={e => { e.stopPropagation(); markRead(n.id); }} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-black/[0.04]" title="Mark as read">
                        <CheckCircle size={14} style={{ color: "rgba(255,255,255,0.36)" }} />
                      </button>
                    )}
                    <button onClick={e => { e.stopPropagation(); deleteN(n.id); }} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50" title="Delete">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PettoPageLayout>
  );
}
