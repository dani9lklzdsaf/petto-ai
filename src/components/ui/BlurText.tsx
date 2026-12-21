"use client";

import { useEffect, useRef, useState, CSSProperties } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BlurTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  /** Extra styles applied to each word span (e.g. fontSize) */
  style?: CSSProperties;
  staggerMs?: number;
  threshold?: number;
  repeat?: boolean;
}

const wordVariants = {
  hidden: { filter: "blur(10px)", opacity: 0, y: 40 },
  visible: { filter: "blur(0px)", opacity: 1, y: 0 },
};

export default function BlurText({
  text,
  className,
  wordClassName,
  style,
  staggerMs = 100,
  threshold = 0.1,
  repeat = false,
}: BlurTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (!repeat) observer.unobserve(el);
        } else if (repeat) {
          setInView(false);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, repeat]);

  const words = text.split(" ");

  return (
    <div
      ref={containerRef}
      className={cn("flex flex-wrap", className)}
      aria-label={text}
    >
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          variants={wordVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          transition={{
            duration: 0.65,
            delay: (i * staggerMs) / 1000,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={cn("inline-block", wordClassName)}
          style={{ marginRight: "0.28em", ...style }}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}
