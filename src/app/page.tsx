"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Menu, X, Heart, Brain, FileText, Zap, Activity } from "lucide-react";

/* ── Video URLs ─────────────────────────────────────────────────── */
const HERO_VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4";
const VIDEO_2 = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_094631_d30ab262-45ee-4b7d-99f3-5d5848c8ef13.mp4";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Nav links ──────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Meus Pets", href: "/pets" },
  { label: "Saúde", href: "/health" },
  { label: "Nutrição", href: "/nutrition" },
  { label: "Adoção", href: "/adoption" },
  { label: "Rede", href: "/network" },
];

/* ── Capabilities ───────────────────────────────────────────────── */
const CAPABILITIES = [
  {
    icon: Heart,
    title: "Inteligência em Saúde",
    tags: ["Histórico Vet.", "Vacinas", "Medicamentos", "Consultas"],
    description: "Um prontuário médico completo para o seu pet — de consultas e vacinas até medicamentos e tendências de saúde ao longo do tempo.",
    href: "/health",
  },
  {
    icon: Zap,
    title: "Nutrição e Dieta",
    tags: ["Planos Alimentares", "Calorias", "Hidratação", "Segurança Alimentar"],
    description: "Acompanhe a alimentação diária, monitore calorias, analise a segurança dos alimentos e conecte a nutrição à evolução do peso do seu pet.",
    href: "/nutrition",
  },
  {
    icon: FileText,
    title: "Documentos do Pet",
    tags: ["Documentos", "Exames", "Prescrições", "Seguro"],
    description: "Armazene e organize todos os documentos importantes — prontuários, resultados de exames, receitas e apólices de seguro em um só lugar.",
    href: "/records",
  },
  {
    icon: Brain,
    title: "Assistente de Saúde IA",
    tags: ["Análise de Imagens", "Segurança Alimentar", "Triagem Visual", "Avaliação de Risco"],
    description: "Envie uma foto e receba insights com IA sobre sintomas, condições de pele, riscos alimentares e próximos passos recomendados.",
    href: "/ai",
  },
];

/* ── Paw logo SVG ───────────────────────────────────────────────── */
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

/* ── Hero Section ───────────────────────────────────────────────── */
function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <section className="relative w-full h-screen min-h-[640px] overflow-hidden bg-black">

      {/* ── z-0: single looping video, always visible ─────────── */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        src={HERO_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-top"
      />

      {/* ── z-10: subtle gradient vignettes (no media) ────────── */}
      <div className="absolute inset-0 pointer-events-none z-10" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.04) 40%, transparent 65%)" }} />
      <div className="absolute inset-0 pointer-events-none z-10" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, transparent 22%)" }} />

      {/* ── z-50: Navigation ──────────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
        className="absolute top-4 left-0 right-0 z-50"
        style={{ padding: "0 16px" }}
        role="navigation"
        aria-label="Navegação principal"
      >
        {/* Outer row: logo | [center space] | right actions */}
        <div className="flex items-center justify-between" style={{ maxWidth: 1400, margin: "0 auto", position: "relative", height: 44 }}>

          {/* Logo pill — left */}
          <Link
            href="/"
            className="liquid-glass rounded-full w-11 h-11 flex items-center justify-center flex-shrink-0 glass-hover focus-ring"
            aria-label="Petto — home"
          >
            <PawLogo />
          </Link>

          {/* Center nav pill — absolutely centered in the outer row */}
          <div
            className="hidden md:flex liquid-glass rounded-full px-2 py-1.5 items-center gap-0.5"
            style={{ position: "absolute", left: "50%", transform: "translateX(-50%)" }}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-1.5 rounded-full text-sm font-body text-white/65 hover:text-white hover:bg-white/[0.06] transition-all duration-200 focus-ring"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side — desktop only */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/auth/signin" className="text-sm text-white/55 hover:text-white transition-colors duration-200 font-body px-2 focus-ring">
              Sign in
            </Link>
            <Link href="/pets" className="liquid-glass rounded-full px-5 py-2 text-sm font-body text-white flex items-center gap-1.5 glass-hover focus-ring">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              Manage My Pets
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden liquid-glass rounded-full w-11 h-11 flex items-center justify-center glass-hover focus-ring"
            onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={18} className="text-white" /> : <Menu size={18} className="text-white" />}
        </button>

        </div>{/* end outer row */}
      </motion.nav>

      {/* ── Mobile menu overlay ───────────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 md:hidden"
          >
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute top-20 left-4 right-4 liquid-glass-strong rounded-[1.25rem] p-6 flex flex-col gap-1"
            >
              {NAV_LINKS.map((link, i) => (
                <motion.div key={link.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05, duration: 0.3 }}>
                  <Link href={link.href} className="block px-4 py-3 rounded-full text-base font-body text-white/70 hover:bg-white/[0.06] hover:text-white transition-all" onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col gap-2">
                <Link href="/auth/signin" className="block px-4 py-3 rounded-full text-base font-body text-white/55 hover:text-white hover:bg-white/[0.04] text-center" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
                <Link href="/pets" className="liquid-glass block text-center px-4 py-3 rounded-full text-base font-body text-white glass-hover" onClick={() => setMenuOpen(false)}>
                  Manage My Pets
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── z-20: Hero content — centered ────────────────────── */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
          className="mb-7"
        >
          <span className="liquid-glass rounded-full px-4 py-1.5 text-[0.7rem] font-body uppercase tracking-widest text-white/60 inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
            Intelligent Pet Health Platform
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
          className="font-heading italic text-white leading-[1.02] tracking-tight mb-6"
          style={{ fontSize: "clamp(2.8rem, 7vw, 6.5rem)" }}
        >
          Because they can&apos;t<br />
          tell you what&apos;s wrong.
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.7 }}
          className="text-base md:text-lg font-body font-light max-w-xl leading-relaxed mb-10"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          Manage your pets&apos; health, nutrition, records, medications and daily care in one intelligent platform.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.85 }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <Link href="/pets" className="liquid-glass-strong rounded-full px-7 py-3 text-sm font-body font-medium text-white flex items-center gap-2 glass-hover focus-ring">
            Manage My Pets <ArrowUpRight size={15} />
          </Link>
          <Link href="/adoption" className="liquid-glass rounded-full px-7 py-3 text-sm font-body text-white/80 glass-hover focus-ring">
            Explore Adoption
          </Link>
        </motion.div>
      </div>

      {/* ── Stats bar — pinned to bottom ──────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 1.1 }}
        className="absolute bottom-8 left-0 right-0 z-20 flex items-center justify-center px-6"
      >
        <div className="liquid-glass rounded-full px-6 py-3 flex items-center gap-6 md:gap-10">
          {[
            { value: "4 Pets", label: "Active Profiles" },
            { value: "12+", label: "Health Records" },
            { value: "3", label: "Upcoming Care" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-white text-sm font-body font-semibold">{s.value}</div>
              <div className="text-white/40 text-[0.65rem] font-body uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ── Capabilities Section ───────────────────────────────────────── */
function CapabilitiesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full min-h-screen overflow-hidden bg-black flex flex-col">
      {/* Single looping video — no crossfade */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video src={VIDEO_2} autoPlay muted loop playsInline aria-hidden="true" className="absolute inset-0 w-full h-full object-cover object-center" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.75) 100%)" }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-12 pt-28 pb-24">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="liquid-glass rounded-full px-4 py-1.5 text-[0.7rem] font-body uppercase tracking-widest text-white/55 inline-flex items-center gap-2 mb-6"
          >
            <Activity size={11} />
            Platform Capabilities
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="font-heading italic text-white leading-[1.0] mb-5"
            style={{ fontSize: "clamp(2.5rem, 6vw, 5.5rem)" }}
          >
            Care,<br />evolved.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-white/45 font-body font-light max-w-lg text-base leading-relaxed"
          >
            From intelligent AI analysis to a connected local animal welfare network — every tool your pet needs in one platform.
          </motion.p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CAPABILITIES.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
              animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.1, ease: "easeOut" }}
            >
              <Link href={cap.href} className="block h-full">
                <div className="liquid-glass-strong rounded-2xl p-6 flex flex-col min-h-[320px] group hover:bg-white/[0.03] transition-all duration-300 cursor-pointer h-full">
                  <div className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center mb-6">
                    <cap.icon size={17} className="text-white/65" />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {cap.tags.map((tag) => (
                      <span key={tag} className="liquid-glass rounded-full px-2.5 py-0.5 text-[0.6rem] font-body font-medium text-white/45 uppercase tracking-wider">{tag}</span>
                    ))}
                  </div>
                  <h3 className="font-heading italic text-xl text-white mb-3 leading-tight">{cap.title}</h3>
                  <p className="text-[0.8rem] font-body text-white/45 leading-relaxed flex-1">{cap.description}</p>
                  <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-xs font-body text-white/35 group-hover:text-white/65 transition-colors">Explore</span>
                    <ArrowUpRight size={14} className="text-white/20 group-hover:text-white/55 transition-colors" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Ecosystem categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-16 text-center"
        >
          <p className="text-white/30 font-body text-xs uppercase tracking-widest mb-6">Everything your pet needs, connected in one place</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {["Veterinary", "Nutrition", "Adoption", "Care", "Health Records", "AI Analysis", "Network"].map((cat) => (
              <span key={cat} className="liquid-glass rounded-full px-4 py-1.5 text-[0.75rem] font-body text-white/45 hover:text-white/70 transition-colors cursor-default">{cat}</span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CapabilitiesSection />
    </>
  );
}
