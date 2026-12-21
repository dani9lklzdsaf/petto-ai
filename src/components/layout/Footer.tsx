import Link from "next/link";

const FOOTER_LINKS = [
  {
    heading: "Platform",
    links: [
      { label: "My Pets", href: "/pets" },
      { label: "Health Records", href: "/health" },
      { label: "Nutrition", href: "/nutrition" },
      { label: "AI Analysis", href: "/ai" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "Adoption", href: "/adoption" },
      { label: "Animal Network", href: "/network" },
      { label: "Lost & Found", href: "/lost-found" },
      { label: "Donations", href: "/donations" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-heading italic text-xl text-white mb-3">Petto</p>
            <p className="text-sm text-white/40 font-body leading-relaxed max-w-[220px]">
              Intelligent care for domestic animals. Because they can&apos;t tell you what&apos;s wrong.
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.heading}>
              <p className="label-text mb-5">{col.heading}</p>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/40 hover:text-white/80 transition-colors duration-200 font-body"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/[0.04]">
          <p className="text-xs text-white/25 font-body">
            © {new Date().getFullYear()} Petto. All rights reserved.
          </p>
          <p className="text-xs text-white/25 font-body">
            Volta Redonda, Brasil
          </p>
        </div>
      </div>
    </footer>
  );
}
