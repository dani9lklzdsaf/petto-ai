"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, Scan, Eye, Stethoscope } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";
import { VIDEOS } from "@/config/videos";

const AI_FEATURES = [
  {
    icon: Stethoscope,
    tag: "DENTAL AI",
    title: "Dental Analysis",
    description:
      "Analyze visible dental characteristics from a photograph and receive general guidance about when professional evaluation may be appropriate.",
    href: "/ai/dental",
  },
  {
    icon: Scan,
    tag: "FOOD AI",
    title: "Food Safety",
    description:
      "Photograph any food and instantly understand if it's safe for your dog, cat or other companion — with detailed nutritional context.",
    href: "/ai/food",
  },
  {
    icon: Eye,
    tag: "HEALTH AI",
    title: "Stool Check",
    description:
      "Observe visible characteristics of your pet's stool and understand what they may indicate — to help you decide when to contact your vet.",
    href: "/ai/stool",
  },
];

export default function AISection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section ref={ref} className="relative w-full overflow-hidden bg-black">
      {/* Background video */}
      <div className="absolute inset-0">
        <FadingVideo video={VIDEOS.aiFeatures} objectPosition="center 40%" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 section-padding">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <GlassBadge dot>AI Analysis</GlassBadge>
          </motion.div>

          <BlurText
            text="See what you might miss."
            wordClassName="font-heading italic text-display-lg text-white"
            staggerMs={90}
            className="mb-6"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-white/40 font-body font-light max-w-lg text-base leading-relaxed"
          >
            Visual AI tools designed to support — never replace — your veterinarian.
            Observe, understand and act with more information.
          </motion.p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {AI_FEATURES.map((feature, i) => (
            <motion.div
              key={feature.tag}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.12 }}
            >
              <GlassCard
                strong
                rounded="2xl"
                hoverable
                className="p-7 flex flex-col h-full group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-10 h-10 rounded-full liquid-glass flex items-center justify-center">
                    <feature.icon size={16} className="text-white/60" />
                  </div>
                  <span className="label-text text-white/30">{feature.tag}</span>
                </div>

                <h3 className="font-heading italic text-xl text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm font-body text-white/50 leading-relaxed flex-1">
                  {feature.description}
                </p>

                <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between">
                  <a
                    href={feature.href}
                    className="text-sm font-body text-white/40 hover:text-white transition-colors"
                  >
                    Try now
                  </a>
                  <ArrowUpRight
                    size={15}
                    className="text-white/20 group-hover:text-white/50 transition-colors"
                  />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Disclaimer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-center text-xs text-white/20 font-body mt-8 max-w-lg mx-auto leading-relaxed"
        >
          These tools provide visual observations only and are not a substitute
          for professional veterinary diagnosis. Always consult a licensed veterinarian
          for health concerns.
        </motion.p>
      </div>
    </section>
  );
}
