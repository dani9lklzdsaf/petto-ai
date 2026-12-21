"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { MapPin, ArrowUpRight, Heart } from "lucide-react";
import FadingVideo from "@/components/ui/FadingVideo";
import GlassCard from "@/components/ui/GlassCard";
import GlassBadge from "@/components/ui/GlassBadge";
import BlurText from "@/components/ui/BlurText";
import GlassButton from "@/components/ui/GlassButton";
import { VIDEOS } from "@/config/videos";

// Placeholder cards — replaced by real DB data on the full adoption page
const ADOPTION_PREVIEWS = [
  {
    name: "Luna",
    gender: "Female",
    age: "2 years",
    species: "Dog",
    location: "Volta Redonda",
    org: "SPA-VR",
    image: "https://images.pexels.com/photos/2023384/pexels-photo-2023384.jpeg?auto=compress&w=600",
  },
  {
    name: "Biscuit",
    gender: "Male",
    age: "1 year",
    species: "Cat",
    location: "Volta Redonda",
    org: "ONG Vira-Lata",
    image: "https://images.pexels.com/photos/1741205/pexels-photo-1741205.jpeg?auto=compress&w=600",
  },
  {
    name: "Theo",
    gender: "Male",
    age: "3 years",
    species: "Dog",
    location: "Barra Mansa",
    org: "Família Animal",
    image: "https://images.pexels.com/photos/1254140/pexels-photo-1254140.jpeg?auto=compress&w=600",
  },
];

export default function AdoptionSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section ref={ref} className="relative w-full overflow-hidden bg-black">
      {/* Background video */}
      <div className="absolute inset-0">
        <FadingVideo video={VIDEOS.adoption} objectPosition="center 60%" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 section-padding">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <GlassBadge dot>Adoption</GlassBadge>
          </motion.div>

          <BlurText
            text="Somewhere nearby, a home is waiting."
            wordClassName="font-heading italic text-display-md text-white"
            staggerMs={80}
            className="mb-5"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-white/40 font-body font-light max-w-md text-base leading-relaxed"
          >
            Connect with local shelters and NGOs to find animals available
            for adoption in your region.
          </motion.p>
        </div>

        {/* Adoption cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mb-10">
          {ADOPTION_PREVIEWS.map((animal, i) => (
            <motion.div
              key={animal.name}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
            >
              <GlassCard strong rounded="2xl" hoverable className="overflow-hidden group">
                {/* Photo */}
                <div className="relative h-52 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={animal.image}
                    alt={`${animal.name} — available for adoption`}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  {/* Available badge */}
                  <div className="absolute top-3 right-3">
                    <span className="liquid-glass rounded-full px-3 py-1 text-[0.6rem] label-text text-white/70">
                      Available
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="font-heading italic text-xl text-white">{animal.name}</h4>
                    <Heart size={14} className="text-white/20 mt-1" />
                  </div>
                  <p className="text-sm text-white/50 font-body mb-3">
                    {animal.gender} · {animal.age} · {animal.species}
                  </p>
                  <div className="flex items-center gap-1.5 mb-4">
                    <MapPin size={12} className="text-white/30" />
                    <span className="text-xs text-white/30 font-body">{animal.location}</span>
                    <span className="text-white/20 mx-1">·</span>
                    <span className="text-xs text-white/30 font-body">{animal.org}</span>
                  </div>
                  <a
                    href={`/adoption/${animal.name.toLowerCase()}`}
                    className="inline-flex items-center gap-1.5 text-sm font-body text-white/60 hover:text-white transition-colors"
                  >
                    View profile
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="flex justify-center"
        >
          <GlassButton
            variant="glass"
            size="lg"
            icon={<ArrowUpRight size={16} />}
            onClick={() => window.location.href = "/adoption"}
          >
            See all animals
          </GlassButton>
        </motion.div>
      </div>
    </section>
  );
}
