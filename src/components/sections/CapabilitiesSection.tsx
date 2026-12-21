"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, Brain, FileText, Globe } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";

const CAPABILITIES = [
  {
    id: "ai",
    icon: Brain,
    title: "AI Health",
    description:
      "Upload a photo and receive intelligent guidance on dental health, food safety and observable symptoms — always with veterinary context.",
    tags: ["Dental Analysis", "Food Safety", "Visual AI", "Health Insights"],
    href: "/ai",
  },
  {
    id: "records",
    icon: FileText,
    title: "Complete Records",
    description:
      "A structured health record for every pet — vaccinations, medications, lab exams, microchip registration and insurance in one place.",
    tags: ["Vaccinations", "Medication", "Exams", "Microchip"],
    href: "/health",
  },
  {
    id: "network",
    icon: Globe,
    title: "Animal Network",
    description:
      "Discover shelters, NGOs, adoption events, veterinary services and animal protection organizations near you — starting with Volta Redonda.",
    tags: ["Adoption", "Rescue", "Donations", "Local Services"],
    href: "/network",
  },
];

export default function CapabilitiesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section ref={ref} className="relative w-full bg-black section-padding px-6 md:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <GlassBadge dot>Capabilities</GlassBadge>
          </motion.div>

          <BlurText
            text="Care, evolved."
            wordClassName="font-heading italic text-display-lg text-white"
            staggerMs={100}
            className="mb-6"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-white/40 font-body font-light max-w-lg text-base leading-relaxed"
          >
            From intelligent AI analysis to a connected local animal welfare
            network — every tool your pet needs in one platform.
          </motion.p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CAPABILITIES.map((cap, i) => (
            <motion.div
              key={cap.id}
              initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
              animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease: "easeOut" }}
            >
              <GlassCard
                strong
                rounded="2xl"
                hoverable
                className="p-8 flex flex-col min-h-[360px] group"
              >
                {/* Icon */}
                <div className="w-12 h-12 rounded-full liquid-glass flex items-center justify-center mb-8">
                  <cap.icon size={20} className="text-white/70" />
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {cap.tags.map((tag) => (
                    <span
                      key={tag}
                      className="liquid-glass rounded-full px-3 py-1 text-[0.65rem] font-body font-medium text-white/50 uppercase tracking-wider"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <h3 className="font-heading italic text-2xl text-white mb-3 leading-tight">
                  {cap.title}
                </h3>

                {/* Description */}
                <p className="text-sm font-body text-white/50 leading-relaxed flex-1">
                  {cap.description}
                </p>

                {/* Link */}
                <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between">
                  <a
                    href={cap.href}
                    className="text-sm font-body text-white/40 hover:text-white transition-colors duration-200"
                  >
                    Explore
                  </a>
                  <ArrowUpRight
                    size={16}
                    className="text-white/20 group-hover:text-white/60 transition-colors"
                  />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
