"use client";

import { useState } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  User, Bell, PawPrint, Shield, Settings, LogOut, Trash2,
  Save, Camera, Check
} from "lucide-react";

type SettingsTab = "account" | "notifications" | "pets" | "privacy" | "system";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="dash-card overflow-hidden mb-4">
      <div className="px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.04)", background: "rgba(255,255,255,0.04)" }}>
        <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.36)" }}>{title}</h3>
      </div>
      <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 py-4 gap-4">
      <div className="flex-1">
        <div className="text-sm font-medium" style={{ color: "#ffffff" }}>{label}</div>
        {description && <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>{description}</div>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="w-11 h-6 rounded-full relative transition-colors"
      style={{ background: value ? "#111" : "#E5E7EB" }}
    >
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all" style={{ left: value ? "calc(100% - 22px)" : "2px" }} />
    </button>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("account");
  const [saved, setSaved] = useState(false);

  // Account
  const [name, setName] = useState("Your Name");
  const [email, setEmail] = useState("you@example.com");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  // Notifications
  const [notifSettings, setNotifSettings] = useState({
    pushVaccine: true, pushMedication: true, pushAppointment: true,
    pushExam: true, pushNutrition: false, pushDocument: true,
    emailDigest: false, emailAlerts: true, smsReminders: false,
    reminderAdvanceDays: "3",
  });

  // Pets prefs
  const [petPrefs, setPetPrefs] = useState({
    weightUnit: "kg", temperatureUnit: "°C", language: "en",
    autoReminders: true, shareHealthData: false,
  });

  // System
  const [sysPrefs, setSysPrefs] = useState({
    theme: "light", compactMode: false, analytics: true,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
    { key: "account", label: "Account", icon: User },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "pets", label: "Pets & Units", icon: PawPrint },
    { key: "privacy", label: "Privacy", icon: Shield },
    { key: "system", label: "System", icon: Settings },
  ];

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>Settings</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Manage your account and preferences</p>
          </div>
          {saved && (
            <div className="flex items-center gap-1.5 text-sm text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              <Check size={13} /> Saved
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-5">
          {/* Sidebar nav */}
          <aside className="sm:w-48 flex-shrink-0">
            <nav className="space-y-0.5">
              {TABS.map(t => {
                const Icon = t.icon;
                return (
                  <button key={t.key} onClick={() => setTab(t.key)}
                    className="sidebar-item w-full text-left"
                    style={{ background: tab === t.key ? "rgba(0,0,0,0.06)" : "transparent", color: tab === t.key ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: tab === t.key ? 600 : 400 }}>
                    <Icon size={16} />
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">

            {/* ── ACCOUNT ──────────────────────────────────────── */}
            {tab === "account" && (
              <div>
                <Section title="Profile">
                  <div className="px-5 py-5">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                          {name.charAt(0) || "U"}
                        </div>
                        <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-black rounded-full flex items-center justify-center">
                          <Camera size={11} className="text-white" />
                        </button>
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "#ffffff" }}>{name}</p>
                        <p className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>{email}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Full Name</label><input className="dash-input" value={name} onChange={e => setName(e.target.value)} /></div>
                      <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Email</label><input type="email" className="dash-input" value={email} onChange={e => setEmail(e.target.value)} /></div>
                      <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Phone</label><input type="tel" className="dash-input" placeholder="+55 (21) 9xxxx-xxxx" value={phone} onChange={e => setPhone(e.target.value)} /></div>
                      <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Bio</label><textarea className="dash-input resize-none" rows={2} placeholder="About you..." value={bio} onChange={e => setBio(e.target.value)} /></div>
                    </div>
                  </div>
                </Section>

                <Section title="Password">
                  <div className="px-5 py-4 space-y-3">
                    <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Current Password</label><input type="password" className="dash-input" placeholder="••••••••" /></div>
                    <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>New Password</label><input type="password" className="dash-input" placeholder="••••••••" /></div>
                    <div><label className="block text-xs font-medium mb-1" style={{ color: "rgba(255,255,255,0.62)" }}>Confirm Password</label><input type="password" className="dash-input" placeholder="••••••••" /></div>
                  </div>
                </Section>

                <div className="flex gap-3">
                  <button onClick={handleSave} className="dash-btn dash-btn-primary"><Save size={14} /> Save Changes</button>
                  <a href="/auth/signin" className="dash-btn dash-btn-secondary"><LogOut size={14} /> Sign Out</a>
                </div>
              </div>
            )}

            {/* ── NOTIFICATIONS ─────────────────────────────────── */}
            {tab === "notifications" && (
              <div>
                <Section title="Push Notifications">
                  {[
                    { key: "pushVaccine", label: "Vaccine reminders", desc: "Upcoming and overdue vaccines" },
                    { key: "pushMedication", label: "Medication reminders", desc: "Daily and scheduled medication alerts" },
                    { key: "pushAppointment", label: "Appointment reminders", desc: "Upcoming vet appointments" },
                    { key: "pushExam", label: "Exam results", desc: "When exam results are available" },
                    { key: "pushNutrition", label: "Nutrition alerts", desc: "Feeding schedule and food safety" },
                    { key: "pushDocument", label: "Document expiry", desc: "Expiring insurance and certificates" },
                  ].map(item => (
                    <Row key={item.key} label={item.label} description={item.desc}>
                      <Toggle value={notifSettings[item.key as keyof typeof notifSettings] as boolean} onChange={v => setNotifSettings(s => ({ ...s, [item.key]: v }))} />
                    </Row>
                  ))}
                </Section>

                <Section title="Email">
                  {[
                    { key: "emailDigest", label: "Weekly digest", desc: "Summary of all pet activity" },
                    { key: "emailAlerts", label: "Health alerts", desc: "Critical health notifications by email" },
                    { key: "smsReminders", label: "SMS reminders", desc: "Text message reminders (requires phone)" },
                  ].map(item => (
                    <Row key={item.key} label={item.label} description={item.desc}>
                      <Toggle value={notifSettings[item.key as keyof typeof notifSettings] as boolean} onChange={v => setNotifSettings(s => ({ ...s, [item.key]: v }))} />
                    </Row>
                  ))}
                </Section>

                <Row label="Reminder advance notice" description="How many days before an event to send reminders">
                  <select className="dash-select" style={{ width: "auto" }} value={notifSettings.reminderAdvanceDays} onChange={e => setNotifSettings(s => ({ ...s, reminderAdvanceDays: e.target.value }))}>
                    {["1", "2", "3", "5", "7", "14"].map(d => <option key={d} value={d}>{d} day{d !== "1" ? "s" : ""}</option>)}
                  </select>
                </Row>

                <button onClick={handleSave} className="dash-btn dash-btn-primary mt-2"><Save size={14} /> Save</button>
              </div>
            )}

            {/* ── PETS & UNITS ──────────────────────────────────── */}
            {tab === "pets" && (
              <div>
                <Section title="Units & Measurements">
                  <Row label="Weight unit">
                    <select className="dash-select" style={{ width: "auto" }} value={petPrefs.weightUnit} onChange={e => setPetPrefs(s => ({ ...s, weightUnit: e.target.value }))}>
                      <option value="kg">kg</option><option value="lbs">lbs</option>
                    </select>
                  </Row>
                  <Row label="Temperature unit">
                    <select className="dash-select" style={{ width: "auto" }} value={petPrefs.temperatureUnit} onChange={e => setPetPrefs(s => ({ ...s, temperatureUnit: e.target.value }))}>
                      <option value="°C">°C (Celsius)</option><option value="°F">°F (Fahrenheit)</option>
                    </select>
                  </Row>
                </Section>

                <Section title="Preferences">
                  <Row label="Auto-set reminders" description="Automatically create reminders from health events">
                    <Toggle value={petPrefs.autoReminders} onChange={v => setPetPrefs(s => ({ ...s, autoReminders: v }))} />
                  </Row>
                  <Row label="Share health data" description="Allow anonymized data to improve the platform">
                    <Toggle value={petPrefs.shareHealthData} onChange={v => setPetPrefs(s => ({ ...s, shareHealthData: v }))} />
                  </Row>
                </Section>

                <button onClick={handleSave} className="dash-btn dash-btn-primary mt-2"><Save size={14} /> Save</button>
              </div>
            )}

            {/* ── PRIVACY ───────────────────────────────────────── */}
            {tab === "privacy" && (
              <div>
                <Section title="Data & Privacy">
                  <Row label="Analytics tracking" description="Help us improve by sharing usage analytics">
                    <Toggle value={sysPrefs.analytics} onChange={v => setSysPrefs(s => ({ ...s, analytics: v }))} />
                  </Row>
                  <Row label="Pet profile visibility" description="Your pets are visible only to you">
                    <span className="status-badge status-good">Private</span>
                  </Row>
                  <Row label="Data export" description="Download all your data as JSON">
                    <button className="dash-btn dash-btn-secondary text-xs py-1.5">Export Data</button>
                  </Row>
                </Section>

                <Section title="Danger Zone">
                  <Row label="Delete account" description="Permanently delete your account and all data">
                    <button className="dash-btn dash-btn-danger text-xs py-1.5"><Trash2 size={12} /> Delete Account</button>
                  </Row>
                </Section>
              </div>
            )}

            {/* ── SYSTEM ────────────────────────────────────────── */}
            {tab === "system" && (
              <div>
                <Section title="Appearance">
                  <Row label="Theme">
                    <div className="flex gap-2">
                      {["light", "dark", "auto"].map(t => (
                        <button key={t} onClick={() => setSysPrefs(s => ({ ...s, theme: t }))}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize"
                          style={{ background: sysPrefs.theme === t ? "#111" : "var(--bg-app)", color: sysPrefs.theme === t ? "#fff" : "var(--text-secondary)", border: `1px solid ${sysPrefs.theme === t ? "transparent" : "var(--border-card)"}` }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </Row>
                  <Row label="Compact mode" description="Reduce spacing for denser layouts">
                    <Toggle value={sysPrefs.compactMode} onChange={v => setSysPrefs(s => ({ ...s, compactMode: v }))} />
                  </Row>
                </Section>

                <Section title="About">
                  <Row label="Version"><span className="text-sm" style={{ color: "rgba(255,255,255,0.36)" }}>Petto v1.0.0</span></Row>
                  <Row label="Platform"><span className="text-sm" style={{ color: "rgba(255,255,255,0.36)" }}>Next.js 14 · Prisma · SQLite</span></Row>
                </Section>

                <button onClick={handleSave} className="dash-btn dash-btn-primary mt-2"><Save size={14} /> Save</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </PettoPageLayout>
  );
}
