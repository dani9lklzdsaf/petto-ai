"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, PawPrint, Heart, Apple, Search, Bell, Settings,
  Users, Brain, Calendar, BarChart2, FileText, Menu, X,
  ChevronRight, LogOut
} from "lucide-react";

const NAV = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/pets", icon: PawPrint, label: "My Pets" },
  { href: "/health", icon: Heart, label: "Health" },
  { href: "/nutrition", icon: Apple, label: "Nutrition" },
  { href: "/adoption", icon: Users, label: "Adoption" },
  { href: "/network", icon: Search, label: "Network" },
  { href: "/ai", icon: Brain, label: "AI Assistant" },
  { href: "/calendar", icon: Calendar, label: "Calendar" },
  { href: "/analytics", icon: BarChart2, label: "Analytics" },
  { href: "/records", icon: FileText, label: "Records" },
  { href: "/search", icon: Search, label: "Search" },
  { href: "/notifications", icon: Bell, label: "Notifications" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

function PawLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-label="Petto">
      <circle cx="11" cy="11" r="9" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.7" />
      <path d="M11 6.5C8.5 6.5 7 8.2 7 10.5C7 13.5 9 15 11 15.5C13 15 15 13.5 15 10.5C15 8.2 13.5 6.5 11 6.5Z" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.9" fill="none" />
      <path d="M9 7.5C9 6 7.5 5.5 7 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M13 7.5C13 6 14.5 5.5 15 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

export default function DashboardLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Apply dashboard body class
  useEffect(() => {
    document.body.classList.add("dashboard");
    return () => document.body.classList.remove("dashboard");
  }, []);

  // Close sidebar on route change
  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  // Lock body scroll when mobile sidebar open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-app)", fontFamily: "'Barlow', sans-serif" }}>

      {/* ── Mobile overlay ─────────────────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Sidebar ────────────────────────────────────────────── */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col w-56 shrink-0 border-r transition-transform duration-300
          lg:relative lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{ background: "var(--bg-sidebar)", borderColor: "var(--border-card)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white flex-shrink-0">
            <PawLogo />
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Petto</span>
          <button className="lg:hidden ml-auto" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
            <X size={16} style={{ color: "var(--text-muted)" }} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link key={href} href={href} className={`sidebar-item ${active ? "active" : ""}`}>
                <Icon size={16} style={{ opacity: active ? 1 : 0.6 }} />
                <span>{label}</span>
                {active && <ChevronRight size={13} className="ml-auto opacity-40" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom user / logout */}
        <div className="p-3 border-t" style={{ borderColor: "var(--border-subtle)" }}>
          <Link href="/settings" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors group">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>My Account</div>
              <div className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>Settings</div>
            </div>
            <LogOut size={13} className="opacity-0 group-hover:opacity-40 transition-opacity" />
          </Link>
        </div>
      </aside>

      {/* ── Main area ──────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top header bar */}
        <header className="flex items-center gap-3 px-4 md:px-6 py-3 border-b shrink-0" style={{ background: "var(--bg-sidebar)", borderColor: "var(--border-card)" }}>
          <button
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/[0.06] transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={18} style={{ color: "var(--text-secondary)" }} />
          </button>

          {title && (
            <h1 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{title}</h1>
          )}

          <div className="ml-auto flex items-center gap-2">
            <Link href="/search" className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs hover:bg-white/[0.06] transition-colors" style={{ color: "var(--text-muted)" }}>
              <Search size={14} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline ml-1 px-1.5 py-0.5 text-[10px] rounded bg-white/[0.08] font-mono">⌘K</kbd>
            </Link>
            <Link href="/notifications" className="relative flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/[0.06] transition-colors">
              <Bell size={16} style={{ color: "var(--text-muted)" }} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
