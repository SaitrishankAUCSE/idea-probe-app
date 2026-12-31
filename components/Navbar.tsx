"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Crown, Sparkles } from "lucide-react";
import { IdeaProbeLogo } from "@/components/IdeaProbeLogo";
import { useAuth } from "@/lib/auth-context";
import Button from "@/components/ui/Button";
import { SidePanel } from "@/components/SidePanel";
import { cn } from "@/lib/utils";

interface NavLink {
  href: string;
  label: string;
}

const publicLinks: NavLink[] = [
  { href: "/pricing", label: "Pricing" },
  { href: "/#sample-report", label: "Examples" },
  { href: "/pricing#faq", label: "FAQ" },
];

const authLinks: NavLink[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/validate", label: "Validate" },
  { href: "/history", label: "History" },
  { href: "/billing", label: "Billing" },
  { href: "/pricing", label: "Pricing" },
];

const authPages = ["/login", "/signup", "/forgot-password"];

export function Navbar() {
  const { user, loading, profileVerified, signOut } = useAuth();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);
  const [userPlan, setUserPlan] = useState("free");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setTimeout(() => setMobileOpen(false), 0);
  }, [pathname]);

  // Fetch user plan for badge display
  useEffect(() => {
    const fetchPlan = async () => {
      if (!user || !profileVerified) return;
      try {
        const res = await fetch("/api/usage");
        if (res.ok) {
          const data = await res.json();
          setUserPlan(data.plan || "free");
        }
      } catch {
        // Silent fail
      }
    };
    fetchPlan();
  }, [user, profileVerified]);

  const links = user ? authLinks : publicLinks;
  const isActive = (href: string) => pathname === href;
  const isAuthPage = authPages.includes(pathname);
  if (pathname === "/" || pathname.startsWith("/admin")) return null;

  const planBadge = userPlan === "visionary" || userPlan === "elite"
    ? { icon: Crown, color: "text-[#7CC9B0]", bg: "bg-[#080808] border border-black/15" }
    : userPlan === "pro"
    ? { icon: Sparkles, color: "text-[#111111]", bg: "bg-white border border-black/15" }
    : null;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b border-black/[0.08]",
          scrolled
            ? "bg-[#EAEAE7]/95 backdrop-blur-md"
            : "bg-[#EAEAE7]/90"
        )}
      >
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-1.5 group focus-ring text-[18px] tracking-[-0.025em] leading-none">
            <IdeaProbeLogo className="w-[18px] h-[18px] shrink-0" />
            <span>
              <span className="font-normal text-[#141414]">Idea</span>
              <span className="font-light text-[#383B3E]">Probe</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="h-4 w-44 rounded-[2px] bg-black/[0.06] animate-pulse" />
                <div className="h-8 w-8 rounded-full bg-black/[0.08] animate-pulse ml-3" />
              </div>
            ) : (
              <>
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative px-3 py-2 text-sm font-medium rounded-lg",
                      "transition-colors duration-200 focus-ring",
                      isActive(link.href)
                        ? "text-[#111111]"
                        : "text-[#686C70] hover:text-[#111111]"
                    )}
                  >
                    {link.label}
                    {isActive(link.href) && (
                      <span className="absolute bottom-0 left-3 right-3 h-[1.5px] bg-[#080808]" />
                    )}
                  </Link>
                ))}

                {/* Auth Actions — hidden on auth pages */}
                {!isAuthPage && (
                  <div className="flex items-center gap-2 ml-4">
                    {user ? (
                      <button
                        onClick={() => setSidePanelOpen(true)}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors group"
                      >
                        {planBadge && (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[2px] text-[11px] font-medium ${planBadge.bg} ${planBadge.color}`}>
                            <planBadge.icon className="w-3 h-3" />
                            {userPlan === "visionary" ? "Visionary" : userPlan === "elite" ? "Elite" : "Pro"}
                          </span>
                        )}
                        <div className="w-8 h-8 rounded-full bg-[#080808] flex items-center justify-center text-white text-xs font-semibold overflow-hidden ring-2 ring-transparent group-hover:ring-black/20 transition-all">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            (user.displayName || user.email || "U")[0].toUpperCase()
                          )}
                        </div>
                      </button>
                    ) : (
                      <>
                        <Link href="/login">
                          <Button variant="ghost" size="sm">Log In</Button>
                        </Link>
                        <Link href="/signup">
                          <Button variant="primary" size="sm">Sign Up</Button>
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile: Avatar + Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            {user && !isAuthPage && (
              <button
                onClick={() => setSidePanelOpen(true)}
                className="p-1"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    (user.displayName || user.email || "U")[0].toUpperCase()
                  )}
                </div>
              </button>
            )}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-foreground-secondary hover:text-foreground hover:bg-white/5 transition-colors focus-ring"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden glass border-t border-border animate-slide-down">
            <div className="flex flex-col gap-1 px-4 py-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-2.5 text-sm font-medium rounded-lg transition-colors",
                    isActive(link.href)
                      ? "text-foreground bg-primary/10"
                      : "text-foreground-secondary hover:text-foreground hover:bg-white/5"
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {/* Mobile Auth — hidden on auth pages */}
              {!loading && !isAuthPage && (
                <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-border">
                  {user ? (
                    <Button variant="ghost" size="sm" onClick={() => setSidePanelOpen(true)} className="justify-start gap-1.5">
                      Account Settings
                    </Button>
                  ) : (
                    <>
                      <Link href="/login">
                        <Button variant="ghost" size="sm" className="w-full">Log In</Button>
                      </Link>
                      <Link href="/signup">
                        <Button variant="primary" size="sm" className="w-full">Sign Up</Button>
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Side Panel */}
      <SidePanel
        isOpen={sidePanelOpen}
        onClose={() => setSidePanelOpen(false)}
        userPlan={userPlan}
      />
    </>
  );
}
