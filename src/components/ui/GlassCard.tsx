import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  strong?: boolean;
  rounded?: "full" | "xl" | "2xl" | "none";
  hoverable?: boolean;
}

export default function GlassCard({
  children,
  strong = false,
  rounded = "xl",
  hoverable = false,
  className,
  ...props
}: GlassCardProps) {
  const roundedMap = {
    full: "rounded-full",
    xl: "rounded-[1.25rem]",
    "2xl": "rounded-[1.5rem]",
    none: "",
  };

  return (
    <div
      className={cn(
        strong ? "liquid-glass-strong" : "liquid-glass",
        roundedMap[rounded],
        hoverable && "glass-hover cursor-pointer transition-transform duration-200 hover:scale-[1.01]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
