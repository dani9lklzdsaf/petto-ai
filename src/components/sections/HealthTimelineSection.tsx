"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Calendar, Stethoscope, Syringe, Activity, Pill, ChevronRight } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";
import { VIDEOS } from "@/config/videos";
import Link from "next/link";

const EASE = [0.16, 1, 0.3, 1] as const;

const TIMELINE_EVENTS = [
  { date: "SEP 18", type: "Veterinary consultation", description: "Annual wellness check. All vital signs normal.", icon: Stethoscope },
  { date: "SEP 04", type: "Blood test",              description: "Complete blood count — results pending.", icon: Activity },
  { date: "AUG 21", type: "Vaccination",             description: "V8 booster — valid for 12 months.", icon: Syringe },
  { date: "JUL 12", type: "Medication started",      description: "Anti-parasitic treatment — 30 day course.", icon: Pill },
  { date: "JUN 08", type: "Dental check",            description: "Early tartar buildup detected.", icon: Calendar },
];

export default function HealthTimelineSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section ref={ref} className="relative w-full overflow-hidden" style={{ backgroundColor: "#000" }}>
      <div className="absolute inset-0">
        <FadingVideo video={VIDEOS.health} objectPosition="70% center" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to left, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 50%, rgba(0,0,0,0.92) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 50%, rgba(0,0,0,0.4) 100%)" }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 py-24 md:py-32 grid grid-cols-1 md:grid-cols-2 gap-16 items-center" style={{ zIndex: 10 }}>

        {/* Left — timeline */}
        <div className="space-y-3">
          {TIMELINE_EVENTS.map((event, i) => (
            <motion.div
              key={`${event.date}-${i}`}
              initial={{ opacity: 0, x: -20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: EASE }}
            >
              <GlassCard rounded="xl" hoverable className="p-4 flex items-center gap-4 group">
                <div className="flex-shrink-0 w-14 text-center">
                  <span className="label-text leading-tight block">{event.date}</span>
                </div>
                <div className="w-px h-8 flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />
                <div className="flex-shrink-0 w-8 h-8 rounded-full liquid-glass flex items-center justify-center">
                  <event.icon size={14} style={{ color: "rgba(255,255,255,0.6)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-body font-medium leading-tight truncate" style={{ color: "rgba(255,255,255,0.9)" }}>
                    {event.type}
                  </p>
                  <p className="text-xs font-body mt-0.5 truncate" style={{ color: "rgba(255,255,255,0.4)" }}>
                    {event.description}
                  </p>
                </div>
                <ChevronRight size={14} className="flex-shrink-0 group-hover:translate-x-1 transition-transform" style={{ color: "rgba(255,255,255,0.2)" }} />
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Right — text */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-6"
          >
            <GlassBadge dot>Health Timeline</GlassBadge>
          </motion.div>

          <BlurText
            text="Every detail. One timeline."
            className="justify-start text-left mb-6"
            wordClassName="font-heading italic text-white"
            style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1.1 }}
            staggerMs={80}
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
            className="font-body font-light leading-relaxed max-w-sm mb-8"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            Every veterinary visit, vaccination, medication and test result in a single
            chronological record — always with you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: EASE, delay: 0.55 }}
          >
            <Link
              href="/health"
              className="inline-flex items-center gap-2 text-sm font-body transition-colors duration-200 group"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              View full timeline
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
