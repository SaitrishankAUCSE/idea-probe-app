"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { IdeaProbeLogo } from "@/components/IdeaProbeLogo";

import { SUPPORT_EMAIL } from "@/lib/plans";

const HIDDEN_ROUTES = ["/", "/login", "/signup", "/forgot-password", "/admin"];

const footerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/validate", label: "Validate" },
  { href: "/history", label: "History" },
  { href: "/billing", label: "Billing" },
  { href: "/pricing", label: "Pricing" },
  { href: "/pricing#faq", label: "FAQ" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  const pathname = usePathname();
  if (HIDDEN_ROUTES.includes(pathname)) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <motion.footer
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#EAEAE7] border-t border-black/[0.08] mt-auto"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-7 flex flex-col md:flex-row items-center justify-between gap-5">
        {/* Animated Brand + Live Status Pill */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[15px] tracking-[-0.02em] text-[#111111]"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
              whileHover={{ scale: 1.15 }}
              className="inline-flex"
            >
              <IdeaProbeLogo className="w-[18px] h-[18px]" />
            </motion.span>
            <span>
              <span className="font-normal text-[#141414]">Idea</span>
              <span className="font-light text-[#383B3E]">Probe</span>
            </span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white border border-black/[0.08] text-[10px] font-mono uppercase tracking-wider text-[#686C70]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7CC9B0] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#3DA885]" />
            </span>
            Engine Online
          </span>
        </div>

        {/* Interactive Animated Links */}
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#686C70]" aria-label="Footer navigation">
          {footerLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-0.5 transition-colors group ${
                  active ? "text-[#111111] font-medium" : "hover:text-[#111111]"
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[1px] bg-[#080808] transition-transform duration-200 origin-left ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Interactive Back-to-Top Pill */}
        <button
          type="button"
          onClick={scrollToTop}
          className="group inline-flex items-center gap-1.5 px-3 h-8 rounded-[2px] bg-white border border-black/[0.1] hover:border-[#080808] hover:bg-[#080808] hover:text-white text-[11px] text-[#111111] font-medium transition-colors cursor-pointer"
        >
          <span>Top</span>
          <ArrowUp className="w-3 h-3 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </motion.footer>
  );
}
