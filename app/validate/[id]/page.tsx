"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/AuthGuard";
import { DimensionBar } from "@/components/DimensionBar";
import { CompetitorCard } from "@/components/CompetitorCard";
import { RiskCard } from "@/components/RiskCard";
import { RadarChart } from "@/components/charts/RadarChart";
import { ScoreGauge } from "@/components/charts/ScoreGauge";
import { formatDateIN, normalizeValidationDoc } from "@/lib/normalize-validation";
import type { ValidationDoc } from "@/types";
import {
  Loader2,
  TrendingUp,
  Swords,
  AlertTriangle,
  Wrench,
  Fingerprint,
  ArrowLeft,
  Share2,
  Download,
  Lightbulb,
  Rocket,
  Radar as RadarIcon,
  CheckCircle2,
  Lock,
  FileSpreadsheet,
  Check,
  RotateCcw,
  X,
  Zap,
  Crown,
} from "lucide-react";
import Link from "next/link";

import { generateReportPDF } from "@/lib/pdf-report";
import { motion, Variants } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};

class ReportRenderBoundary extends React.Component<
  { children: React.ReactNode; onRetry: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onRetry: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-black/[0.08] rounded-[4px] p-8 text-center max-w-md mx-auto my-12">
          <AlertTriangle className="w-8 h-8 text-[#9E3330] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#111111] mb-2">
            Unable to display report
          </h2>
          <p className="text-sm text-[#686C70] mb-5">
            Something went wrong while rendering this report. Your data is safely saved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] bg-[#080808] text-white text-[12px] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] border border-black/[0.12] bg-white text-[#111111] text-[12px] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to History
            </Link>
          </div>
          <p className="text-xs text-[#686C70]">
            Support:{" "}
            <a href="mailto:saitrishankb9@gmail.com" className="underline text-[#111111]">
              saitrishankb9@gmail.com
            </a>
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();

  const [validation, setValidation] = useState<ValidationDoc | null>(null);
  const [userPlan, setUserPlan] = useState<string>("free");
  const [freeUsage, setFreeUsage] = useState<{ used: number; remaining: number } | null>(null);
  const [showUpgradePopup, setShowUpgradePopup] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "scores" | "competitors" | "risks" | "roadmap">("all");
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`ideaprobe_steps_${id}`);
      if (saved) setCheckedSteps(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [id]);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      try {
        localStorage.setItem(`ideaprobe_steps_${id}`, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  useEffect(() => {
    const fetchResult = async () => {
      if (!user) return;
      setLoading(true);
      setError("");
      try {
        const [res, usageRes] = await Promise.all([
          fetch(`/api/validate/${id}`),
          fetch(`/api/usage`),
        ]);

        if (!res.ok) {
          setError("Validation report not found.");
          setLoading(false);
          return;
        }

        const rawData = await res.json();
        setValidation(normalizeValidationDoc(rawData));

        if (usageRes.ok) {
          const usageData = await usageRes.json();
          setUserPlan(usageData.plan || "free");
          if (usageData.plan === "free") {
            setFreeUsage({
              used: usageData.used ?? 0,
              remaining: usageData.remaining ?? Math.max(0, 3 - (usageData.used ?? 0)),
            });
            // Popup only right after a new free validation (?upgrade=1),
            // not every time an old report is opened from History.
            if (new URLSearchParams(window.location.search).get("upgrade") === "1") {
              setShowUpgradePopup(true);
            }
          }
        }
      } catch {
        setError("Failed to load results. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id, user, reloadNonce]);

  const closeUpgradePopup = () => {
    setShowUpgradePopup(false);
    router.replace(`/validate/${id}`);
  };

  useEffect(() => {
    if (!showUpgradePopup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeUpgradePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showUpgradePopup, id]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = validation
      ? `IdeaProbe Report (${validation.result.overallScore}/100)`
      : "IdeaProbe Validation Report";

    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
        await navigator.share({ title: shareTitle, url: shareUrl });
        showToast("Shared successfully");
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied");
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Link copied");
      } catch {
        showToast("Could not copy link");
      }
    }
  };

  const handleDownloadPDF = async () => {
    if (userPlan === "free") {
      showToast("PDF export is a Pro/Visionary feature");
      router.push("/pricing");
      return;
    }
    if (!validation) {
      showToast("Report is still loading");
      return;
    }

    setGeneratingPDF(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 60));
      generateReportPDF(validation);
      showToast("PDF downloaded");
    } catch (err) {
      console.error("Failed to generate PDF", err);
      showToast("Failed to generate PDF. Please try again.");
    } finally {
      setGeneratingPDF(false);
    }
  };

  const handleDownloadCSV = () => {
    if (userPlan === "free") {
      showToast("CSV Export requires Pro or Visionary");
      router.push("/pricing");
      return;
    }
    if (!validation) return;
    const r = validation.result;
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

    const csvLines: string[] = [];
    csvLines.push("IDEAPROBE VALIDATION REPORT");
    csvLines.push(`Idea,${esc(validation.ideaText)}`);
    csvLines.push(`Overall Score,${r.overallScore}/100`);
    csvLines.push(`Analyzed On,${formatDateIN(validation.createdAt)}`);
    csvLines.push(`Recommendation,${esc(r.recommendation)}`);
    csvLines.push("");

    csvLines.push("DIMENSION SCORES");
    csvLines.push("Dimension,Score (/10),Analysis");
    csvLines.push(`Market Size,${r.marketSize.score},${esc(r.marketSize.analysis)}`);
    csvLines.push(`Competition,${r.competition.score},${esc(r.competition.analysis)}`);
    csvLines.push(`Risk Assessment,${r.riskAssessment.score},${esc(r.riskAssessment.biggestRisk)}`);
    csvLines.push(`Feasibility,${r.feasibility.score},${esc(r.feasibility.analysis)}`);
    csvLines.push(`Uniqueness,${r.uniqueness.score},${esc(r.uniqueness.analysis)}`);
    csvLines.push(`Scalability,${r.scalability?.score ?? 5},${esc(r.scalability?.analysis ?? "")}`);
    csvLines.push("");

    csvLines.push("COMPETITORS");
    csvLines.push("Name,URL,Description,Threat Level");
    r.competition.competitors.forEach((c) => {
      csvLines.push([esc(c.name), esc(c.url || "General alternative"), esc(c.description), esc(c.threatLevel)].join(","));
    });

    csvLines.push("");
    csvLines.push("RISK ASSESSMENT");
    csvLines.push("Name,Severity,Description,Mitigation");
    r.riskAssessment.risks.forEach((risk) => {
      csvLines.push([esc(risk.name), esc(risk.severity), esc(risk.description), esc(risk.mitigation)].join(","));
    });

    csvLines.push("");
    csvLines.push("NEXT STEPS");
    csvLines.push("Step,Action");
    r.nextSteps.forEach((step, idx) => {
      csvLines.push(`${idx + 1},${esc(step)}`);
    });

    const csvContent = "\uFEFF" + csvLines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `IdeaProbe-Report-${id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("CSV downloaded");
  };

  const prepareChartData = () => {
    if (!validation) return [];
    const r = validation.result;
    return [
      { subject: "Market Size", A: r.marketSize.score * 10, fullMark: 100 },
      { subject: "Competition", A: r.competition.score * 10, fullMark: 100 },
      { subject: "Risk Level", A: r.riskAssessment.score * 10, fullMark: 100 },
      { subject: "Feasibility", A: r.feasibility.score * 10, fullMark: 100 },
      { subject: "Uniqueness", A: r.uniqueness.score * 10, fullMark: 100 },
      // Fallback for older documents missing scalability
      { subject: "Scalability", A: (r.scalability?.score || 5) * 10, fullMark: 100 },
    ];
  };

  return (
    <AuthGuard>
      {showUpgradePopup && freeUsage && (
        <div
          className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-4 pb-4 sm:pb-0"
          role="dialog"
          aria-modal="true"
          aria-label="Upgrade your plan"
          onClick={closeUpgradePopup}
        >
          <div
            className="w-full max-w-md bg-white rounded-[6px] border border-black/[0.1] p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeUpgradePopup}
              aria-label="Close"
              className="absolute right-3 top-3 p-1.5 rounded-[2px] text-[#686C70] hover:text-[#111111] hover:bg-[#EAEAE7] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#767E85]">
              Report ready
            </p>
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111111] mt-1.5">
              {freeUsage.remaining > 0
                ? `You used ${freeUsage.used} of 3 free validations`
                : "That was your last free validation"}
            </h2>
            <p className="text-[13px] text-[#686C70] mt-2 leading-relaxed">
              {freeUsage.remaining > 0
                ? `Free plan gives 3 validations total for lifetime. You have ${freeUsage.remaining} left. Upgrade once and keep validating without worrying about the limit.`
                : "Free plan gives 3 validations total for lifetime, and all 3 are used. Upgrade once to keep validating."}
            </p>

            <div className="mt-5 space-y-2.5">
              <Link
                href="/pricing"
                className="flex items-center justify-between gap-3 w-full px-4 py-3.5 rounded-[4px] bg-gradient-to-r from-[#080808] to-[#2B2E31] hover:brightness-125 text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-all"
              >
                <span className="flex items-center gap-2.5 text-left">
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>
                    <span className="block text-[13px] font-semibold">Upgrade to Pro</span>
                    <span className="block text-[11px] text-white/70">10 validations per day · PDF &amp; CSV export</span>
                  </span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-[15px] font-bold">₹499</span>
                  <span className="block text-[10px] text-white/70">one-time · lifetime</span>
                </span>
              </Link>

              <Link
                href="/pricing"
                className="flex items-center justify-between gap-3 w-full px-4 py-3.5 rounded-[4px] bg-gradient-to-r from-[#0D3B2E] to-[#206B53] hover:brightness-110 text-white shadow-[0_10px_24px_rgba(32,107,83,0.28)] transition-all"
              >
                <span className="flex items-center gap-2.5 text-left">
                  <Crown className="w-4 h-4 shrink-0" />
                  <span>
                    <span className="block text-[13px] font-semibold">Upgrade to Visionary</span>
                    <span className="block text-[11px] text-white/70">Unlimited validations for lifetime</span>
                  </span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-[15px] font-bold">₹1,999</span>
                  <span className="block text-[10px] text-white/70">one-time · lifetime</span>
                </span>
              </Link>
            </div>

            <button
              type="button"
              onClick={closeUpgradePopup}
              className="w-full mt-4 py-2.5 text-[12px] font-medium text-[#686C70] hover:text-[#111111] cursor-pointer"
            >
              Continue to my report
            </button>
            <p className="text-center text-[11px] text-[#767E85]">
              One-time payment only. No subscription, no recurring fees.
            </p>
          </div>
        </div>
      )}
      <div className="min-h-screen px-5 sm:px-8 pt-20 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Back navigation */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <Link
              href="/history"
              className="inline-flex items-center gap-2 text-sm text-foreground-secondary hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to History
            </Link>
            {toastMessage && (
              <div
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#080808] text-white text-xs font-medium shadow-sm"
              >
                <Check className="w-3.5 h-3.5 text-[#7CC9B0]" />
                {toastMessage}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-foreground-secondary">Loading results...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
              <AlertTriangle className="w-10 h-10 text-danger" />
              <p className="text-foreground-secondary">{error}</p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="px-5 py-2 rounded-[2px] bg-[#080808] text-white text-xs font-medium cursor-pointer"
                >
                  Retry
                </button>
                <Link
                  href="/history"
                  className="px-5 py-2 rounded-[2px] border border-black/[0.12] bg-white text-[#111111] text-xs font-medium"
                >
                  Back to History
                </Link>
              </div>
            </div>
          ) : validation ? (
            <ReportRenderBoundary onRetry={() => setReloadNonce((n) => n + 1)}>
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-8" 
              id="report-content"
            >
              {/* Header */}
              <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 p-4 rounded-2xl bg-background/50">
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                    Validation Results
                  </h1>
                  <p className="text-foreground-secondary line-clamp-2">
                    {validation.ideaText}
                  </p>
                  <p className="text-xs text-foreground-tertiary mt-2">
                    Analyzed on {formatDateIN(validation.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2" data-html2canvas-ignore>
                  <button
                    onClick={handleShare}
                    className="p-2.5 rounded-xl glass text-foreground-secondary hover:text-foreground transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                  <button
                    onClick={handleDownloadCSV}
                    className="p-2.5 rounded-xl glass text-foreground-secondary hover:text-foreground transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span className="hidden sm:inline">
                      {userPlan !== "free" ? "CSV Export" : "CSV Export (Pro)"}
                    </span>
                    {userPlan === "free" && <Lock className="w-3 h-3 ml-1" />}
                  </button>
                  <button
                    onClick={handleDownloadPDF}
                    disabled={generatingPDF}
                    className="p-2.5 rounded-xl gradient-primary text-white hover:opacity-90 transition-colors flex items-center gap-2 text-sm font-medium"
                  >
                    {generatingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    <span className="hidden sm:inline">
                      {userPlan !== "free" ? "PDF Report" : "PDF Report (Pro)"}
                    </span>
                    {userPlan === "free" && <Lock className="w-3 h-3 ml-1" />}
                  </button>
                </div>
              </motion.div>

              {/* Interactive Quick-Scan Verdict & Tabs */}
              <div className="space-y-4" data-html2canvas-ignore>
                <div className="bg-white border border-black/[0.08] rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-[#EAEAE7]/70 border border-black/[0.12] text-[11px] font-medium uppercase tracking-wider text-[#111111]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          validation.result.overallScore >= 70
                            ? "bg-[#16A34A]"
                            : validation.result.overallScore >= 45
                            ? "bg-[#D97706]"
                            : "bg-[#DC2626]"
                        }`}
                      />
                      {validation.result.overallScore >= 70
                        ? "Strong Go"
                        : validation.result.overallScore >= 45
                        ? "Pivot Recommended"
                        : "High Risk · Rethink"}
                    </span>
                    <span className="text-[12px] text-[#686C70]">
                      {validation.result.competition.competitors.length} competitors ·{" "}
                      {validation.result.riskAssessment.risks.length} risks ·{" "}
                      {validation.result.nextSteps.length} action steps
                    </span>
                  </div>
                  <span className="text-[11px] text-[#767E85] font-mono">
                    {checkedSteps.length}/{validation.result.nextSteps.length} steps done
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Report sections">
                  {[
                    { key: "all", label: "All Sections" },
                    { key: "scores", label: "Scores & Radar" },
                    { key: "competitors", label: `Competitors (${validation.result.competition.competitors.length})` },
                    { key: "risks", label: `Risks (${validation.result.riskAssessment.risks.length})` },
                    { key: "roadmap", label: "Roadmap & Pivots" },
                  ].map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === t.key}
                      onClick={() => setActiveTab(t.key as typeof activeTab)}
                      className={`px-3.5 h-8 rounded-[2px] text-[11px] font-medium cursor-pointer border transition-colors ${
                        activeTab === t.key
                          ? "bg-[#080808] text-white border-[#080808]"
                          : "bg-white text-[#686C70] border-black/[0.1] hover:text-[#111111]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Overall Score + Radar Chart */}
              {(activeTab === "all" || activeTab === "scores") && (
              <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-6">
                <div className="glass-light rounded-2xl p-8 flex flex-col items-center justify-center border border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-full h-full bg-primary/5 -z-10" />
                  <h3 className="font-semibold text-foreground-secondary mb-8 uppercase tracking-widest text-sm">Overall Viability</h3>
                  <ScoreGauge score={validation.result.overallScore} size={200} />
                  
                  <p className="mt-8 text-foreground-secondary text-center max-w-[280px] text-sm leading-relaxed">
                    {validation.result.whyThisScore || (validation.result.overallScore >= 70
                      ? "This idea shows strong potential. The fundamentals are solid and the market timing looks good."
                      : validation.result.overallScore >= 40
                      ? "This idea has promise but faces significant challenges. Consider pivoting."
                      : "This idea faces major headwinds. It's highly recommended to rethink the core premise.")}
                  </p>
                </div>
                
                {/* Radar Chart */}
                <div className="glass-light rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[350px] border border-white/5 relative">
                  <div className="absolute bottom-0 left-0 w-full h-full bg-accent/5 -z-10" />
                  <h3 className="font-semibold text-foreground-secondary mb-4 uppercase tracking-widest text-sm">Analysis Radar</h3>
                  <RadarChart data={prepareChartData()} />
                </div>
              </motion.div>
              )}

              {/* Startup Archetype (NEW) */}
              {validation.result.startupArchetype && (
                <motion.div variants={itemVariants} className="glass rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0">
                    <Rocket className="w-6 h-6 text-white" />
                  </div>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap flex-1 gap-6 sm:justify-between w-full">
                    <div>
                      <p className="text-xs text-foreground-tertiary uppercase tracking-wider mb-1">Archetype</p>
                      <p className="font-semibold text-primary-light">{validation.result.startupArchetype.type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-tertiary uppercase tracking-wider mb-1">Execution Difficulty</p>
                      <p className="font-semibold">{validation.result.startupArchetype.difficulty}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-tertiary uppercase tracking-wider mb-1">Est. Time to MVP</p>
                      <p className="font-semibold">{validation.result.startupArchetype.timeToMvp}</p>
                    </div>
                    <div>
                      <p className="text-xs text-foreground-tertiary uppercase tracking-wider mb-1">Monetization</p>
                      <p className="font-semibold text-success">{validation.result.startupArchetype.monetizationPotential}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Opportunities (NEW) */}
              {(activeTab === "all" || activeTab === "roadmap") && validation.result.opportunities && validation.result.opportunities.list.length > 0 && (
                <motion.div variants={itemVariants} className="glass rounded-2xl p-6 sm:p-8 border border-success/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-success/10 rounded-full blur-[50px] pointer-events-none" />
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2 relative z-10">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    Opportunities & Niches
                  </h2>
                  <p className="text-foreground-secondary mb-6 relative z-10">
                    {validation.result.opportunities.analysis}
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-3 relative z-10">
                    {validation.result.opportunities.list.map((opp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm bg-background/50 rounded-lg p-3 border border-border">
                        <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                        <span>{opp}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {validation.result.pivotSuggestions && validation.result.pivotSuggestions.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-border/50 relative z-10">
                      <h3 className="text-lg font-semibold mb-4 text-primary-light">Actionable Pivot Suggestions</h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {validation.result.pivotSuggestions.map((pivot, idx) => (
                          <div key={idx} className="glass-light rounded-xl p-4 border border-primary/20">
                            <Lightbulb className="w-5 h-5 text-warning mb-2" />
                            <p className="text-sm text-foreground-secondary">{pivot}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Dimension Scores */}
              {(activeTab === "all" || activeTab === "scores") && (
              <motion.div variants={itemVariants} className="glass rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Score Breakdown
                </h2>
                <div className="space-y-5">
                  <DimensionBar
                    label="Market Size"
                    score={validation.result.marketSize.score}
                    analysis={validation.result.marketSize.analysis}
                    icon={TrendingUp}
                  />
                  <DimensionBar
                    label="Competition"
                    score={validation.result.competition.score}
                    analysis={validation.result.competition.analysis}
                    icon={Swords}
                  />
                  <DimensionBar
                    label="Risk Level"
                    score={validation.result.riskAssessment.score}
                    analysis={validation.result.riskAssessment.biggestRisk}
                    icon={AlertTriangle}
                  />
                  <DimensionBar
                    label="Feasibility"
                    score={validation.result.feasibility.score}
                    analysis={validation.result.feasibility.analysis}
                    icon={Wrench}
                  />
                  <DimensionBar
                    label="Uniqueness"
                    score={validation.result.uniqueness.score}
                    analysis={validation.result.uniqueness.analysis}
                    icon={Fingerprint}
                  />
                  {/* Scalability for newer validations */}
                  {validation.result.scalability && (
                    <DimensionBar
                      label="Scalability"
                      score={validation.result.scalability.score}
                      analysis={validation.result.scalability.analysis}
                      icon={TrendingUp}
                    />
                  )}
                </div>
              </motion.div>
              )}

              {/* Competitors */}
              {(activeTab === "all" || activeTab === "competitors") && (
                validation.result.competition.competitors.length > 0 ? (
                  <motion.div variants={itemVariants}>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Swords className="w-5 h-5 text-warning" />
                      Competitors & Alternatives
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {validation.result.competition.competitors.map(
                        (competitor, index) => (
                          <CompetitorCard
                            key={index}
                            name={competitor.name}
                            url={competitor.url}
                            description={competitor.description}
                            threatLevel={competitor.threatLevel}
                          />
                        )
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 text-center text-sm text-[#686C70]">
                    No direct competitors were listed for this report.
                  </div>
                )
              )}

              {/* Risk Assessment */}
              {(activeTab === "all" || activeTab === "risks") && (
                validation.result.riskAssessment.risks.length > 0 ? (
                  <motion.div variants={itemVariants}>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-danger" />
                      Risk Assessment
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {validation.result.riskAssessment.risks.map(
                        (risk, index) => (
                          <RiskCard
                            key={index}
                            name={risk.name}
                            severity={risk.severity}
                            description={risk.description}
                            mitigation={risk.mitigation}
                          />
                        )
                      )}
                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 text-center text-sm text-[#686C70]">
                    No specific risk items were recorded for this report.
                  </div>
                )
              )}

              {/* Recommendation */}
              {(activeTab === "all" || activeTab === "roadmap") && (
              <motion.div variants={itemVariants} className="glass rounded-2xl p-6 sm:p-8 border border-primary/20">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-warning" />
                  Recommendation
                </h2>
                <p className="text-foreground-secondary leading-relaxed">
                  {validation.result.recommendation}
                </p>
              </motion.div>
              )}

              {/* SWOT Analysis (Elite Exclusive) */}
              {(activeTab === "all" || activeTab === "roadmap") && validation.result.swotAnalysis && (
                <motion.div variants={itemVariants} className="space-y-6">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Deep-Dive SWOT Analysis (Elite)
                  </h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-success">
                      <h3 className="font-bold text-success text-lg mb-3">
                        Strengths
                      </h3>
                      <ul className="space-y-2 text-sm text-foreground-secondary list-disc pl-4">
                        {validation.result.swotAnalysis.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Weaknesses */}
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-danger">
                      <h3 className="font-bold text-danger text-lg mb-3">
                        Weaknesses
                      </h3>
                      <ul className="space-y-2 text-sm text-foreground-secondary list-disc pl-4">
                        {validation.result.swotAnalysis.weaknesses.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Opportunities */}
                    <div className="glass rounded-2xl p-6 border-l-4 border-primary">
                      <h3 className="font-bold text-primary text-lg mb-3">
                        Opportunities
                      </h3>
                      <ul className="space-y-2 text-sm text-foreground-secondary list-disc pl-4">
                        {validation.result.swotAnalysis.opportunities.map((o, i) => (
                          <li key={i}>{o}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Threats */}
                    <div className="glass rounded-2xl p-6 border-l-4 border-warning">
                      <h3 className="font-bold text-warning text-lg mb-3">
                        Threats
                      </h3>
                      <ul className="space-y-2 text-sm text-foreground-secondary list-disc pl-4">
                        {validation.result.swotAnalysis.threats.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Next Steps (Interactive Checklist) */}
              {(activeTab === "all" || activeTab === "roadmap") && validation.result.nextSteps.length > 0 && (
                <motion.div variants={itemVariants} className="glass rounded-2xl p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-success" />
                      Interactive Action Roadmap
                    </h2>
                    <span className="text-xs font-mono text-foreground-tertiary">
                      {checkedSteps.length}/{validation.result.nextSteps.length} completed
                    </span>
                  </div>
                  <ol className="space-y-2.5">
                    {validation.result.nextSteps.map((step, index) => {
                      const done = checkedSteps.includes(index);
                      return (
                        <li key={index}>
                          <button
                            type="button"
                            onClick={() => toggleStep(index)}
                            className={`w-full text-left flex items-start gap-3 p-3 rounded-[2px] border transition-colors cursor-pointer ${
                              done
                                ? "bg-[#EAEAE7]/60 border-black/[0.15] text-[#111111]"
                                : "bg-white border-black/[0.08] hover:border-black/25 text-[#111111]"
                            }`}
                          >
                            <span
                              className={`flex-shrink-0 w-6 h-6 rounded-[2px] text-xs font-bold flex items-center justify-center transition-colors ${
                                done
                                  ? "bg-[#206B53] text-white"
                                  : "bg-[#080808] text-white"
                              }`}
                            >
                              {done ? "✓" : index + 1}
                            </span>
                            <span className={`text-sm pt-0.5 ${done ? "line-through opacity-75" : "text-foreground-secondary"}`}>
                              {step}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </motion.div>
              )}

              {/* Methodology & Estimate Note */}
              <div className="bg-white border border-black/[0.08] rounded-[4px] p-5 text-xs text-[#686C70] leading-relaxed">
                <strong className="text-[#111111] uppercase tracking-wider font-mono text-[10px] block mb-1">
                  Methodology &amp; Estimates
                </strong>
                Scores, market size figures, and competitor summaries are structured AI estimates based on your idea description and stated assumptions. Verify demand directly with target customers before committing capital.
              </div>

              {/* Validate another idea CTA */}
              <motion.div variants={itemVariants} className="text-center pt-4 pb-8" data-html2canvas-ignore>
                <Link
                  href="/validate"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium transition-colors"
                >
                  <RadarIcon className="w-4 h-4" />
                  Validate Another Idea
                </Link>
              </motion.div>
            </motion.div>
            </ReportRenderBoundary>
          ) : null}
        </div>
      </div>
    </AuthGuard>
  );
}
