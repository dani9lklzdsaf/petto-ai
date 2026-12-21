"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassBadge from "@/components/ui/GlassBadge";
import GlassButton from "@/components/ui/GlassButton";
import { VIDEOS } from "@/config/videos";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroSection() {
  return (
    <section
      className="relative w-full h-screen min-h-[640px] flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: "#111" }}
    >
      {/* ── Layer 1: cinematic video + poster ─────────────────── */}
      <div className="absolute inset-0 z-0">
        <FadingVideo
          video={VIDEOS.hero}
          objectPosition="top center"
        />
      </div>

      {/* ── Layer 2: gradient vignettes ───────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.05) 35%, rgba(0,0,0,0.15) 100%)",
          zIndex: 2,
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to right, rgba(0,0,0,0.15) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)",
          zIndex: 2,
        }}
      />

      {/* ── Layer 3: hero content ─────────────────────────────── */}
      <div
        className="relative flex flex-col items-center text-center px-6 max-w-5xl mx-auto w-full"
        style={{ zIndex: 10 }}
      >
        {/* Badge — visible immediately, then motion enhances */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
          className="mb-8"
        >
          <GlassBadge dot>Intelligent Animal Health Platform</GlassBadge>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
          className="font-heading italic text-white leading-[1.02] tracking-tight mb-6"
          style={{ fontSize: "clamp(2.8rem, 7vw, 6.5rem)" }}
        >
          Because they can&apos;t
          <br />
          tell you what&apos;s wrong.
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
          className="text-base md:text-lg font-body font-light max-w-xl leading-relaxed mb-10"
          style={{ color: "rgba(255,255,255,0.65)" }}
        >
          Track their health, understand their habits, make safer decisions
          and connect with the people protecting animals in your community.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.65 }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <GlassButton
            variant="white"
            size="lg"
            icon={<ArrowUpRight size={16} />}
            onClick={() => { window.location.href = "/auth/signup"; }}
          >
            Create a pet profile
          </GlassButton>
          <Link href="/adoption">
            <GlassButton variant="glass" size="lg">
              Explore adoption
            </GlassButton>
          </Link>
        </motion.div>
      </div>

      {/* ── Scroll hint ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ zIndex: 10 }}
      >
        <span
          className="font-body uppercase tracking-widest"
          style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.35)" }}
        >
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ChevronDown size={16} style={{ color: "rgba(255,255,255,0.3)" }} />
        </motion.div>
      </motion.div>
    </section>
  );
}
