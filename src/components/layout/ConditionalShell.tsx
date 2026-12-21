"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/layout/Footer";

/**
 * ConditionalShell
 *
 * The Home page (/) renders its own full-screen hero with a built-in navbar
 * (position: absolute inside the hero). No outer nav is needed there.
 *
 * All secondary pages (/pets, /health … /settings) use PettoPageLayout
 * which includes its own sticky glass nav. No outer nav needed there either.
 *
 * Auth pages (/auth/*) get a plain wrapper with no decorative nav.
 *
 * So ConditionalShell simply passes children through for every route,
 * and adds the Footer only on the Home page.
 */
export default function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <>
      <main>{children}</main>
      {isHome && <Footer />}
    </>
  );
}
