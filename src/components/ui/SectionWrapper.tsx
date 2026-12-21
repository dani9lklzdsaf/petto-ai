import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

interface SectionWrapperProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  size?: "default" | "sm" | "none";
  as?: "section" | "div" | "article";
}

export default function SectionWrapper({
  children,
  size = "default",
  as: Tag = "section",
  className,
  ...props
}: SectionWrapperProps) {
  const padding = {
    default: "section-padding",
    sm: "section-padding-sm",
    none: "",
  };

  return (
    <Tag className={cn("relative w-full", padding[size], className)} {...props}>
      {children}
    </Tag>
  );
}
