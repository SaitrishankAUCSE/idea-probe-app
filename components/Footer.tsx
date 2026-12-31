"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const footerLinks = [
  { href: "/pricing", label: "Pricing" },
  { href: "/login", label: "Login" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <footer className="bg-[#EAEAE7] border-t border-black/[0.08] mt-auto">
      <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#686C70]">
        <span className="text-[#111111] tracking-[-0.02em]">
          Idea<span className="text-[#767E85]">Probe</span> · © {new Date().getFullYear()}
        </span>
        <nav className="flex flex-wrap items-center gap-5" aria-label="Footer navigation">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-[#111111] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
