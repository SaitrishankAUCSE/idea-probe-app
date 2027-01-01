/* ============================================
   VALIDATE PAGE — app/validate/page.tsx
   ============================================
   
   🎓 TEACHING NOTES:
   
   This is the CORE of the product — the page where users
   type their startup idea and click "Validate."
   
   Design decisions:
   1. ONE textarea, ONE button. No forms, no fields.
      Friction kills conversion. Keep it stupidly simple.
   2. Show remaining validations (creates urgency for free users)
   3. Show tips for better results (improves output quality)
   4. The LoadingScreen component covers the page during analysis
   
   Data flow:
   1. User types idea → clicks "Validate My Idea"
   2. We POST to /api/validate with { idea, token }
   3. API calls Claude, saves to Firestore, returns result
   4. We redirect to /validate/{validationId} (results page)
   
   Protected route:
   This page uses AuthGuard to require login.
   If you're not signed in, you get redirected to /login.
   ============================================ */

"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/AuthGuard";
import { AILoadingAnimation } from "@/components/AILoadingAnimation";
import {
  Radar,
  Lightbulb,
  AlertCircle,
  Sparkles,
  Loader2,
  Zap,
  CheckCircle2,
  Lock,
  Crown,
  Search,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

/* Helpful tips that rotate — teach users how to write better prompts */
const tips = [
  "Describe who your target customer is",
  "Mention the specific problem you're solving",
  "Include how your solution is different from existing options",
  "Be specific about the business model (SaaS, marketplace, etc.)",
  "Mention the market or industry you're targeting",
];

function ValidateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const isUpgraded = searchParams.get("upgraded") === "true";
  const [showUpgradeSuccess, setShowUpgradeSuccess] = useState(isUpgraded);

  const [idea, setIdea] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState("");
  const [currentTip, setCurrentTip] = useState(0);
  const [usageLoaded, setUsageLoaded] = useState(false);
  const [usageInfo, setUsageInfo] = useState({
    plan: "free" as "free" | "pro" | "elite" | "visionary",
    used: 0,
    limit: 3 as number | "Unlimited",
  });

  /* Auto-hide upgrade success */
  useEffect(() => {
    if (showUpgradeSuccess) {
      const timeout = setTimeout(() => {
        setShowUpgradeSuccess(false);
        router.replace("/validate");
      }, 4000);
      return () => clearTimeout(timeout);
    }
  }, [showUpgradeSuccess, router]);

  /* Pre-fill templates */
  const templates = [
    { label: "B2B SaaS", text: "A B2B SaaS platform that helps [target customer] solve [specific problem] by [core feature]. We will monetize through [pricing model] and our main differentiator is [unique advantage]." },
    { label: "Marketplace", text: "A two-sided marketplace connecting [supply side] with [demand side]. The core problem we solve is [friction in current market]. We take a [%] take rate on GMV. Our initial GTM strategy focuses on [specific niche]." },
    { label: "AI Tool", text: "An AI-powered tool that automates [workflow] for [target user]. It integrates with [existing tools] and uses [specific data/model] to achieve [outcome]. Target pricing is [price]/mo." },
  ];

  /* Rotate tips every 4 seconds */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  /* Fetch user's current usage on mount */
  useEffect(() => {
    const fetchUsage = async () => {
      if (!user) return;
      try {
        const res = await fetch("/api/usage");
        if (res.ok) {
          const data = await res.json();
          setUsageInfo(data);
        }
      } catch {
        // Silently fail — usage display is nice-to-have
      } finally {
        setUsageLoaded(true);
      }
    };
    fetchUsage();
  }, [user]);

  /* --- Handle Validation --- */
  const handleValidate = async () => {
    if (!idea.trim()) {
      setError("Please describe your startup idea first.");
      return;
    }

    if (idea.trim().length < 20) {
      setError("Please provide more detail — at least a sentence or two.");
      return;
    }

    if ((usageInfo.plan === "free" || usageInfo.plan === "pro") && typeof usageInfo.limit === "number" && usageInfo.used >= usageInfo.limit) {
      router.push("/pricing");
      return;
    }

    setError("");
    setIsValidating(true);

    try {
      const response = await fetch("/api/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idea: idea.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        if (response.status === 403) {
          if (usageInfo.plan === "pro") {
            setError("You've reached your Pro limit of 10 validations per day. Upgrade to Visionary for unlimited access.");
          } else {
            setError("You have used all 3 free lifetime validations. Upgrade to Pro for 10 per day, or Visionary for unlimited lifetime.");
          }
        } else {
          setError(data.error || "Something went wrong. Please try again.");
        }
        setIsValidating(false);
        return;
      }

      const data = await response.json();
      /* Navigate to the results page. Free users get the upgrade popup there. */
      router.push(
        data.showUpgradePopup
          ? `/validate/${data.validationId}?upgrade=1`
          : `/validate/${data.validationId}`
      );
    } catch {
      setError("Network error. Please check your connection and try again.");
      setIsValidating(false);
    }
  };

  /* Character count with color coding */
  const charCount = idea.length;
  const getCharCountColor = () => {
    if (charCount === 0) return "text-foreground-tertiary";
    if (charCount < 20) return "text-danger";
    if (charCount < 50) return "text-warning";
    return "text-success";
  };

  return (
    <AuthGuard>
      {/* Upgrade Success Animation */}
      <AnimatePresence>
        {showUpgradeSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 backdrop-blur-2xl"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              className="text-center relative p-8"
            >
              {/* Glowing Orb Backdrop */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div 
                  animate={{ scale: [1, 2, 3], opacity: [1, 0.5, 0] }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="w-40 h-40 rounded-full bg-success/40 blur-3xl absolute" 
                />
              </div>

              <motion.div 
                initial={{ y: 50, scale: 0.5 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ type: "spring", damping: 15, stiffness: 300 }}
                className="w-24 h-24 mx-auto bg-gradient-to-br from-success to-emerald-400 rounded-full flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(16,185,129,0.5)] relative z-10"
              >
                <Crown className="w-12 h-12 text-white" />
              </motion.div>
              
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-bold mb-4 gradient-text-success relative z-10"
              >
                Upgrade Successful!
              </motion.h2>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-xl text-foreground-secondary max-w-md mx-auto relative z-10"
              >
                Your account is now upgraded. Welcome to the elite tier of startup founders.
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading screen overlay — shows premium animation while AI analyzes */}
      <AILoadingAnimation isVisible={isValidating} />

      <div className="min-h-screen px-4 sm:px-8 pt-20 pb-10">
        <div className="w-full max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-[4px] gradient-primary mb-3">
              <Radar className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-normal tracking-[-0.03em] mb-1.5">
              Validate Your Idea
            </h1>
            <p className="text-foreground-secondary text-sm">
              Describe your startup idea below. Be as specific as possible for
              better results.
            </p>
          </div>

          {/* Main card */}
          <div className="glass rounded-[4px] p-5 sm:p-7">
            {/* Usage counter */}
            <div className="flex items-center justify-between mb-4">
              <div className="text-[11px] font-mono text-[#686C70] tabular-nums">
                {!usageLoaded ? (
                  <span className="inline-block h-6 w-40 rounded-[2px] bg-[#EAEAE7] animate-pulse" />
                ) : usageInfo.plan === "visionary" || usageInfo.plan === "elite" ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#EAEAE7]/70 border border-black/[0.1] text-[#111111]">
                    Visionary · Unlimited ({usageInfo.used} used today)
                  </span>
                ) : usageInfo.plan === "pro" ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#EAEAE7]/70 border border-black/[0.1] text-[#111111]">
                    Pro · {usageInfo.used}/{usageInfo.limit} used today
                  </span>
                ) : (
                  <span className="text-foreground-secondary">
                    <span
                      className={
                        typeof usageInfo.limit === "number" && usageInfo.used >= usageInfo.limit
                          ? "text-danger font-semibold"
                          : "text-foreground"
                      }
                    >
                      {usageInfo.used}
                    </span>
                    /{usageInfo.limit} free lifetime validations used
                  </span>
                )}
              </div>

              {usageInfo.plan === "free" &&
                typeof usageInfo.limit === "number" &&
                usageInfo.used >= usageInfo.limit && (
                  <a
                    href="/pricing"
                    className="text-sm text-primary hover:text-primary-light font-medium transition-colors"
                  >
                    Upgrade →
                  </a>
                )}
            </div>

            {/* Template Chips */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-[#767E85] font-medium uppercase tracking-wider">
                  Start with a template
                </span>
                {idea.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIdea("")}
                    className="text-[11px] text-[#686C70] hover:text-[#111111] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl) => {
                  const selected = idea === tpl.text;
                  return (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setIdea(tpl.text)}
                      className={`text-[11px] px-3 py-1.5 rounded-[2px] border transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#080808] text-white border-[#080808]"
                          : "bg-[#EAEAE7]/60 text-[#111111] border-black/[0.1] hover:border-black/30"
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Limit Reached Warning Banner */}
            <AnimatePresence>
              {(usageInfo.plan === "free" || usageInfo.plan === "pro") && typeof usageInfo.limit === "number" && usageInfo.used >= usageInfo.limit && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-[#EAEAE7]/70 rounded-[2px] p-4 border border-black/[0.15] flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className="w-9 h-9 rounded-[2px] bg-[#080808] text-white flex items-center justify-center flex-shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[#111111] font-medium text-sm mb-0.5">{usageInfo.plan === "free" ? "Free" : "Pro"} Limit Reached</h3>
                      <p className="text-[#686C70] text-xs">
                        {usageInfo.plan === "free"
                          ? "You have used all 3 free lifetime validations. Upgrade to Pro for 10 validations per day, or Visionary for unlimited lifetime."
                          : "You have used all 10 Pro validations for today. Upgrade to Visionary for unlimited lifetime."}
                      </p>
                    </div>
                    <a href="/pricing" className="flex-shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white font-medium text-[11px] transition-colors">
                      Upgrade to {usageInfo.plan === "free" ? "Pro" : "Visionary"}
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Textarea */}
            <div className="relative">
              <textarea
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && idea.trim().length >= 20 && !isValidating) {
                    e.preventDefault();
                    handleValidate();
                  }
                }}
                placeholder="Example: A mobile app that helps remote workers find and book co-working spaces near them..."
                rows={6}
                maxLength={2000}
                disabled={isValidating}
                className="w-full p-4 rounded-[2px] bg-[#EAEAE7]/45 border border-black/[0.1] text-[#111111] placeholder:text-[#767E85] focus:outline-none focus:border-black/35 transition-colors resize-none text-sm leading-relaxed disabled:opacity-50"
              />

              {/* Character counter */}
              <div
                className={`absolute bottom-3 right-3 text-[11px] font-mono tabular-nums ${getCharCountColor()}`}
              >
                {charCount}/2000
              </div>
            </div>

            {/* Live Prompt Readiness Indicators */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {[
                  { label: "20+ chars", ok: idea.trim().length >= 20 },
                  { label: "Target user", ok: /for |user|team|founder|student|business|company|customer|b2b|b2c/i.test(idea) },
                  { label: "Problem / goal", ok: /solve|help|automate|reduce|find|track|build|save|manage/i.test(idea) },
                  { label: "Pricing / model", ok: /\$|₹|month|year|saas|marketplace|fee|subscri|price|free/i.test(idea) },
                ].map((sig) => (
                  <span
                    key={sig.label}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border transition-colors ${
                      sig.ok
                        ? "bg-[#080808] border-[#080808] text-white"
                        : "bg-white border-black/[0.1] text-[#686C70]"
                    }`}
                  >
                    <span>{sig.ok ? "✓" : "·"}</span>
                    <span>{sig.label}</span>
                  </span>
                ))}
              </div>
              <span className="hidden sm:inline text-[11px] font-mono text-[#767E85]">
                Ctrl + Enter to run
              </span>
            </div>

            {/* Rotating tip */}
            <div className="flex items-start gap-2 mt-3 text-xs text-[#686C70]">
              <Lightbulb className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-[#B45309]" />
              <span key={currentTip} className="animate-fade-in">
                <span className="font-medium text-[#111111]">Tip:</span> {tips[currentTip]}
              </span>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2 mt-4 text-xs text-[#9E3330] bg-[#9E3330]/10 px-3.5 py-2.5 rounded-[2px]">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Validate button */}
            <button
              onClick={handleValidate}
              disabled={isValidating || !idea.trim()}
              className="w-full mt-5 h-11 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white font-medium text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isValidating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (usageInfo.plan === "free" && typeof usageInfo.limit === "number" && usageInfo.used >= usageInfo.limit) ? (
                <>
                  <Zap className="w-4 h-4" />
                  Limit Reached — Upgrade Plan
                </>
              ) : (
                <>
                  <span>Validate My Idea</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* What you'll get */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-black/[0.08] bg-white/80 mt-6">
            {[
              { label: "Competitors", Icon: Search },
              { label: "Market Size", Icon: TrendingUp },
              { label: "Risk Score", Icon: AlertTriangle },
              { label: "Next Steps", Icon: ArrowRight },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3.5 border-r border-b border-black/[0.08] flex items-center justify-center gap-2 text-xs text-[#686C70]"
              >
                <item.Icon className="w-3.5 h-3.5 text-[#111111]" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

export default function ValidatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-foreground-secondary text-sm">Loading validation engine...</p>
      </div>
    }>
      <ValidateContent />
    </Suspense>
  );
}
