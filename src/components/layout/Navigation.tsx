"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import GlassButton from "@/components/ui/GlassButton";

// Top nav shown only on Home and auth pages (dashboard has its own sidebar)
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "My Pets", href: "/pets" },
  { label: "Health", href: "/health" },
  { label: "Nutrition", href: "/nutrition" },
  { label: "Adoption", href: "/adoption" },
  { label: "Network", href: "/network" },
];

function PawLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-label="Petto">
      <circle cx="11" cy="11" r="9" stroke="white" strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M11 6.5 C8.5 6.5 7 8.2 7 10.5 C7 13.5 9 15 11 15.5 C13 15 15 13.5 15 10.5 C15 8.2 13.5 6.5 11 6.5Z" stroke="white" strokeWidth="1.1" strokeOpacity="0.9" fill="none" />
      <path d="M9 7.5 C9 6 7.5 5.5 7 6.5" stroke="white" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M13 7.5 C13 6 14.5 5.5 15 6.5" stroke="white" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
}

export default function Navigation() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        className="fixed top-4 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="liquid-glass rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 glass-hover focus-ring" aria-label="Petto — home">
          <PawLogo />
        </Link>

        {/* Desktop center links */}
        <div className="hidden md:flex liquid-glass rounded-full px-2 py-1.5 items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href}
                className={cn("px-4 py-1.5 rounded-full text-sm font-body transition-all duration-200 focus-ring",
                  active ? "bg-white/10 text-white" : "text-white/60 hover:text-white hover:bg-white/[0.04]")}>
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/auth/signin" className="text-sm text-white/60 hover:text-white transition-colors duration-200 font-body px-2 focus-ring">
            Sign in
          </Link>
          <GlassButton variant="white" size="sm" icon={<ArrowUpRight size={14} />} onClick={() => window.location.href = "/pets"}>
            Get Started
          </GlassButton>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden liquid-glass rounded-full w-12 h-12 flex items-center justify-center glass-hover focus-ring"
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={18} className="text-white" /> : <Menu size={18} className="text-white" />}
        </button>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute top-20 left-4 right-4 liquid-glass-strong rounded-[1.25rem] p-6 flex flex-col gap-1"
            >
              {NAV_LINKS.map((link, i) => {
                const active = pathname === link.href;
                return (
                  <motion.div key={link.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05, duration: 0.3 }}>
                    <Link href={link.href}
                      className={cn("block px-4 py-3 rounded-full text-base font-body transition-all duration-200",
                        active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/[0.04] hover:text-white")}>
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
              <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col gap-2">
                <Link href="/auth/signin" className="block px-4 py-3 rounded-full text-base font-body text-white/60 hover:text-white hover:bg-white/[0.04] transition-all text-center">
                  Sign in
                </Link>
                <GlassButton variant="white" size="lg" className="w-full justify-center" icon={<ArrowUpRight size={16} />} onClick={() => window.location.href = "/pets"}>
                  Get Started
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
