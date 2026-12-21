"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { MapPin, ArrowUpRight, Building2, Heart, Stethoscope } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";
import GlassButton from "@/components/ui/GlassButton";
import { VIDEOS } from "@/config/videos";

const NETWORK_STATS = [
  { value: "12+", label: "Organizations", icon: Building2 },
  { value: "200+", label: "Animals rescued", icon: Heart },
  { value: "4", label: "Vet clinics", icon: Stethoscope },
  { value: "1", label: "City covered", icon: MapPin },
];

export default function NetworkSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section ref={ref} className="relative w-full overflow-hidden bg-black">
      {/* Background video */}
      <div className="absolute inset-0">
        <FadingVideo video={VIDEOS.network} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 section-padding">

        {/* Header */}
        <div className="flex flex-col items-start mb-16 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <GlassBadge dot>Animal Network</GlassBadge>
          </motion.div>

          <BlurText
            text="Protecting animals starts locally."
            wordClassName="font-heading italic text-display-md text-white"
            staggerMs={80}
            className="justify-start text-left mb-5"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-white/40 font-body font-light text-base leading-relaxed max-w-md"
          >
            Discover shelters, veterinary services, adoption events and
            organizations working for animal welfare in Volta Redonda and
            the surrounding region.
          </motion.p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {NETWORK_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
              animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
            >
              <GlassCard strong rounded="xl" className="p-5 flex flex-col items-start gap-3">
                <div className="w-8 h-8 rounded-full liquid-glass flex items-center justify-center">
                  <stat.icon size={14} className="text-white/50" />
                </div>
                <div>
                  <p className="text-2xl font-heading italic text-white">{stat.value}</p>
                  <p className="label-text mt-0.5">{stat.label}</p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Map preview CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <GlassButton
            variant="white"
            size="lg"
            icon={<ArrowUpRight size={16} />}
            onClick={() => window.location.href = "/network"}
          >
            Explore the map
          </GlassButton>
          <a
            href="/network"
            className="text-sm font-body text-white/40 hover:text-white/70 transition-colors"
          >
            View all organizations →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
