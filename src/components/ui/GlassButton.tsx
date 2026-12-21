"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "glass" | "white" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      variant = "glass",
      size = "md",
      children,
      icon,
      iconPosition = "right",
      className,
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-body font-medium transition-all duration-200 focus-ring active:scale-[0.97] select-none cursor-pointer";

    const variants = {
      glass:
        "liquid-glass rounded-full text-white/90 hover:bg-white/[0.04]",
      white:
        "bg-white text-black rounded-full hover:bg-white/90 active:bg-white/80",
      ghost:
        "rounded-full text-white/60 hover:text-white hover:bg-white/[0.04]",
    };

    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-2.5 text-sm",
      lg: "px-8 py-3.5 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {icon && iconPosition === "left" && icon}
        {children}
        {icon && iconPosition === "right" && icon}
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
export default GlassButton;
