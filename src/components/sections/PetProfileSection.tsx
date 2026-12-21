"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, Pill, CircleCheck, AlertTriangle, Activity, Heart } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";
import { VIDEOS } from "@/config/videos";

const EASE = [0.16, 1, 0.3, 1] as const;

const HEALTH_INDICATORS = [
  { icon: Shield,       label: "Vaccinations", status: "Up to date",       ok: true  },
  { icon: Pill,         label: "Medication",   status: "1 active",         ok: true  },
  { icon: CircleCheck,  label: "Microchip",    status: "Registered",       ok: true  },
  { icon: AlertTriangle,label: "Dental",       status: "Check recommended",ok: false },
  { icon: Heart,        label: "Insurance",    status: "Active",           ok: true  },
  { icon: Activity,     label: "Last exam",    status: "2 weeks ago",      ok: true  },
];

export default function PetProfileSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section
      ref={ref}
      className="relative w-full min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: "#000" }}
    >
      {/* Background */}
      <div className="absolute inset-0">
        <FadingVideo video={VIDEOS.petProfile} objectPosition="center 30%" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 60%, rgba(0,0,0,0.2) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%, rgba(0,0,0,0.25) 100%)" }} />
      </div>

      {/* Content */}
      <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 py-24 md:py-32 grid grid-cols-1 md:grid-cols-2 gap-16 items-center" style={{ zIndex: 10 }}>

        {/* Left — text */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-6"
          >
            <GlassBadge dot>Pet Profile</GlassBadge>
          </motion.div>

          <BlurText
            text="Every detail of their health. In one place."
            className="justify-start text-left mb-6"
            wordClassName="font-heading italic text-white"
            style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", lineHeight: 1.1 }}
            staggerMs={80}
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
            className="font-body font-light leading-relaxed max-w-md"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            A complete digital health record for your pet — vaccinations, medications,
            exams, microchip, insurance and more — all connected and always accessible.
          </motion.p>
        </div>

        {/* Right — glass health card */}
        <div className="flex justify-center md:justify-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={inView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            className="w-full max-w-sm"
          >
            <GlassCard strong rounded="2xl" className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="label-text mb-1">Active profile</p>
                  <h3 className="font-heading italic text-2xl text-white leading-tight">Hubert</h3>
                  <p className="font-body text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                    Border Collie · 4 years
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full liquid-glass flex items-center justify-center">
                  <Activity size={18} style={{ color: "rgba(255,255,255,0.7)" }} />
                </div>
              </div>

              <div className="mb-4">
                <p className="label-text mb-3">Wellness indicators</p>
                <div className="flex flex-col gap-2.5">
                  {HEALTH_INDICATORS.map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ duration: 0.4, ease: EASE, delay: 0.3 + i * 0.07 }}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon size={14} style={{ color: item.ok ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.35)" }} />
                        <span className="text-sm font-body" style={{ color: "rgba(255,255,255,0.7)" }}>
                          {item.label}
                        </span>
                      </div>
                      <span
                        className="text-xs font-body px-2.5 py-1 rounded-full"
                        style={{
                          background: item.ok ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.04)",
                          color: item.ok ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.4)",
                        }}
                      >
                        {item.status}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="label-text">Overall wellness</span>
                  <span className="text-xs font-body" style={{ color: "rgba(255,255,255,0.4)" }}>82%</span>
                </div>
                <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={inView ? { width: "82%" } : {}}
                    transition={{ duration: 1, ease: EASE, delay: 0.7 }}
                    className="h-full rounded-full"
                    style={{ background: "rgba(255,255,255,0.4)" }}
                  />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
