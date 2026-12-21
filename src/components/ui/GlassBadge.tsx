import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface GlassBadgeProps {
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

export default function GlassBadge({ children, className, dot = false }: GlassBadgeProps) {
  return (
    <div
      className={cn(
        "liquid-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5",
        className
      )}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-white/50 flex-shrink-0" />
      )}
      <span className="label-text">{children}</span>
    </div>
  );
}
