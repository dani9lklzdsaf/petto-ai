"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Bell, Search, FlaskConical, MapPin } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { label: "Home",        href: "/" },
  { label: "Meus Pets",   href: "/pets" },
  { label: "Saúde",       href: "/health" },
  { label: "Nutrição",    href: "/nutrition" },
  { label: "Petto Find",  href: "/petto-find" },
  { label: "Vision Labs", href: "/vision-labs" },
  { label: "Adoção",      href: "/adoption" },
  { label: "Rede",        href: "/network" },
];

function PawLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-label="Petto">
      <circle cx="11" cy="11" r="9" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M11 6.5C8.5 6.5 7 8.2 7 10.5C7 13.5 9 15 11 15.5C13 15 15 13.5 15 10.5C15 8.2 13.5 6.5 11 6.5Z"
        stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.9" fill="none" />
      <path d="M9 7.5C9 6 7.5 5.5 7 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M13 7.5C13 6 14.5 5.5 15 6.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

export default function PettoPageLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <div className="page-shell">
      {/* ── Top nav bar ──────────────────────────────────────────── */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "var(--glass-bg)",
          backdropFilter: "var(--glass-blur)",
          WebkitBackdropFilter: "var(--glass-blur)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 20px",
            height: 56,
            display: "flex",
            alignItems: "center",
            position: "relative",
            gap: 12,
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              width: 36,
              height: 36,
              borderRadius: "var(--radius-pill)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: "var(--brand)",
              color: "#fff",
              textDecoration: "none",
            }}
            aria-label="Petto home"
          >
            <PawLogo />
          </Link>

          {/* Center nav pill — absolutely centered */}
          <nav
            className="hidden md:flex items-center"
            style={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              gap: 2,
            }}
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href + "/"));
              const isVision = link.href === "/vision-labs";
              const isFind  = link.href === "/petto-find";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="focus-ring"
                  style={{
                    padding: "6px 13px",
                    borderRadius: "var(--radius-pill)",
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    fontFamily: "'Barlow', sans-serif",
                    textDecoration: "none",
                    transition: "all 0.15s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    background: active ? "var(--brand-light)" : "transparent",
                    color: active ? "var(--brand)" : "var(--txt-secondary)",
                  }}
                  onMouseEnter={e => {
                    if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "var(--bg-hover)";
                    if (!active) (e.currentTarget as HTMLAnchorElement).style.color = "var(--txt-primary)";
                  }}
                  onMouseLeave={e => {
                    if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                    if (!active) (e.currentTarget as HTMLAnchorElement).style.color = "var(--txt-secondary)";
                  }}
                >
                  {isVision && <FlaskConical size={12} />}
                  {isFind && <MapPin size={12} />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-1 ml-auto">
            <Link
              href="/search"
              className="focus-ring"
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", borderRadius: 8, fontSize: "0.8rem", color: "var(--txt-muted)", textDecoration: "none", transition: "color 0.15s" }}
            >
              <Search size={14} />
              <span className="hidden lg:inline" style={{ fontFamily: "'Barlow', sans-serif" }}>Search</span>
              <kbd style={{ fontSize: "0.62rem", padding: "1px 5px", borderRadius: 4, background: "var(--bg-hover)", color: "var(--txt-muted)", fontFamily: "monospace" }}>⌘K</kbd>
            </Link>
            <Link
              href="/notifications"
              className="focus-ring"
              style={{ position: "relative", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, textDecoration: "none" }}
              aria-label="Notifications"
            >
              <Bell size={15} style={{ color: "var(--txt-muted)" }} />
              <span style={{ position: "absolute", top: 7, right: 7, width: 5, height: 5, borderRadius: "50%", background: "var(--danger)" }} />
            </Link>
            <ThemeToggle />
            <Link
              href="/pets"
              className="p-btn p-btn-primary focus-ring"
              style={{ padding: "6px 14px", fontSize: "0.8rem", textDecoration: "none", marginLeft: 4 }}
            >
              Meus Pets
            </Link>
          </div>

          {/* Mobile: theme toggle + hamburger */}
          <div className="md:hidden flex items-center gap-2 ml-auto">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(v => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              style={{ width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg-hover)", cursor: "pointer" }}
            >
              {mobileOpen
                ? <X size={16} style={{ color: "var(--txt-primary)" }} />
                : <Menu size={16} style={{ color: "var(--txt-primary)" }} />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile menu ────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            style={{ position: "fixed", inset: 0, zIndex: 50 }}
            className="md:hidden"
          >
            <div
              style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                top: 64,
                left: 12,
                right: 12,
                borderRadius: "var(--radius-xl)",
                padding: "12px",
                background: "var(--bg-surface-solid)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-lg)",
              }}
            >
              {NAV_LINKS.map((link, i) => {
                const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href + "/"));
                const isVision = link.href === "/vision-labs";
                const isFind  = link.href === "/petto-find";
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Link
                      href={link.href}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "11px 14px",
                        borderRadius: "var(--radius-sm)",
                        fontSize: "0.9rem",
                        fontFamily: "'Barlow', sans-serif",
                        fontWeight: active ? 600 : 400,
                        textDecoration: "none",
                        color: active ? "var(--brand)" : "var(--txt-primary)",
                        background: active ? "var(--brand-light)" : "transparent",
                        transition: "all 0.15s",
                      }}
                      onClick={() => setMobileOpen(false)}
                    >
                      {isVision && <FlaskConical size={14} />}
                      {isFind && <MapPin size={14} />}
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
              <div style={{ borderTop: "1px solid var(--border)", marginTop: 8, paddingTop: 8 }}>
                <Link
                  href="/pets"
                  className="p-btn p-btn-primary"
                  style={{ width: "100%", padding: "11px 14px", textDecoration: "none", justifyContent: "center" }}
                  onClick={() => setMobileOpen(false)}
                >
                  Meus Pets
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Page content ─────────────────────────────────────────── */}
      <main>{children}</main>
    </div>
  );
}
