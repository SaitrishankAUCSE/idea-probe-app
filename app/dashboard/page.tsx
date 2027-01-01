"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/AuthGuard";
import { formatDateIN } from "@/lib/normalize-validation";
import { isOwnerAdminEmail } from "@/lib/plans";
import type { ValidationDoc } from "@/types";
import {
  ArrowRight,
  Download,
  Loader2,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

interface UsageData {
  plan: "free" | "pro" | "elite" | "visionary";
  used: number;
  limit: number | "Unlimited";
}

interface PaymentRequestSummary {
  id: string;
  plan: string;
  annual: boolean;
  amount: number;
  utr: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

function DashboardCard({
  plan,
  holderName,
  email,
  cardDigits,
  quotaLabel,
}: {
  plan: string;
  holderName: string;
  email: string;
  cardDigits: string;
  quotaLabel: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pointer, setPointer] = useState({ x: 50, y: 50, rx: 0, ry: 0 });
  const isPaid = plan === "pro" || plan === "elite" || plan === "visionary";
  const tierLabel =
    plan === "visionary" || plan === "elite"
      ? "VISIONARY"
      : plan === "pro"
      ? "PRO MEMBER"
      : "FREE TIER";

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = Math.min(Math.max(((e.clientX - r.left) / r.width) * 100, 0), 100);
    const py = Math.min(Math.max(((e.clientY - r.top) / r.height) * 100, 0), 100);
    setPointer({
      x: px,
      y: py,
      rx: Number((((50 - py) / 50) * 4).toFixed(2)),
      ry: Number((((px - 50) / 50) * 5).toFixed(2)),
    });
  };

  return (
    <div className="relative w-full max-w-[300px]" style={{ perspective: "900px" }}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[6%] right-[6%] -bottom-2.5 h-5 rounded-full bg-black/35 blur-md"
      />
      <div
        ref={cardRef}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setHovered(false);
          setPointer({ x: 50, y: 50, rx: 0, ry: 0 });
        }}
        className="relative w-full aspect-[219/138] rounded-[10px] overflow-hidden select-none cursor-default"
        style={{
          background:
            "linear-gradient(138deg, #212122 0%, #131314 38%, #0c0c0d 72%, #151516 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.1), inset 0 -1px 0 rgba(0, 0, 0, 0.7), 0 12px 28px -10px rgba(0, 0, 0, 0.4)",
          transform: `rotateX(${pointer.rx}deg) rotateY(${pointer.ry}deg)`,
          transition: hovered
            ? "transform 120ms cubic-bezier(0.16, 1, 0.3, 1)"
            : "transform 450ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Metallic Chip */}
        <svg
          viewBox="0 0 30 22"
          aria-hidden="true"
          className="absolute left-[9.6%] top-[28%] w-[13.7%] h-[15.9%]"
        >
          <rect x="0.5" y="0.5" width="29" height="21" rx="3" fill="#B5B8BC" stroke="#8A8D91" strokeWidth="0.6" />
          <g stroke="#222325" strokeWidth="0.85" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.6 0.6 V21.4" />
            <path d="M20.4 0.6 V21.4" />
            <path d="M0.6 7.5 H9.6" />
            <path d="M0.6 14.5 H9.6" />
            <path d="M20.4 7.5 H29.4" />
            <path d="M20.4 14.5 H29.4" />
            <rect x="11.8" y="6.8" width="6.4" height="8.4" rx="1.6" />
            <path d="M15 0.6 V6.8" />
            <path d="M15 15.2 V21.4" />
          </g>
        </svg>

        {/* Radial Emblem */}
        <svg
          viewBox="0 0 40 40"
          aria-hidden="true"
          className={`absolute right-[5.9%] top-[9.4%] w-[11.4%] h-[18.1%] transition-transform duration-700 ease-out ${
            hovered ? "rotate-[20deg] scale-[1.04]" : "rotate-0 scale-100"
          }`}
        >
          <circle cx="16.5" cy="20" r="6.8" fill="#0B0B0C" />
          {Array.from({ length: 24 }, (_, i) => {
            const rad = (((i * 360) / 24) * Math.PI) / 180;
            const x1 = 16.5 + Math.cos(rad) * 7.4;
            const y1 = 20 + Math.sin(rad) * 7.4;
            const x2 = 20 + Math.cos(rad + 0.22) * 17.2;
            const y2 = 20 + Math.sin(rad + 0.22) * 17.2;
            const alpha = 0.24 + 0.68 * ((Math.cos(rad - 0.35) + 1) / 2);
            return (
              <line
                key={i}
                x1={x1.toFixed(2)}
                y1={y1.toFixed(2)}
                x2={x2.toFixed(2)}
                y2={y2.toFixed(2)}
                stroke={`rgba(232, 234, 236, ${alpha.toFixed(2)})`}
                strokeWidth="1"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Tier Badge (top-left) */}
        <div className="absolute left-[9.6%] top-[13%] flex items-center gap-1.5">
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full ${
              isPaid ? "bg-[#7CC9B0]" : "bg-white/40"
            }`}
          />
          <span
            className={`text-[8px] font-medium tracking-[0.16em] uppercase ${
              isPaid ? "text-[#7CC9B0]" : "text-white/60"
            }`}
          >
            {tierLabel}
          </span>
        </div>

        {/* Embossed Debit Card Details */}
        <div className="absolute inset-x-[9.6%] bottom-[11%] space-y-1">
          <div className="font-mono text-[11px] tracking-[0.16em] text-white/85 tabular-nums">
            {cardDigits}
          </div>
          <div className="flex items-center justify-between text-[8px] tracking-[0.14em] uppercase text-white/60">
            <span className="truncate max-w-[65%] text-white/85">{holderName}</span>
            <span className="tabular-nums text-white/75">{quotaLabel}</span>
          </div>
          <div className="text-[8px] text-white/45 truncate">{email}</div>
        </div>

        {/* Interactive pointer sheen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background: `radial-gradient(circle 140px at ${pointer.x}% ${pointer.y}%, rgba(255,255,255,0.09) 0%, rgba(124,201,176,0.05) 40%, transparent 72%)`,
          }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [usage, setUsage] = useState<UsageData | null>(null);
  const [validations, setValidations] = useState<ValidationDoc[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [quickIdea, setQuickIdea] = useState("");
  const [quickError, setQuickError] = useState("");
  const [validating, setValidating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortByScore, setSortByScore] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const isAdmin = isOwnerAdminEmail(user?.email);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [usageRes, historyRes, payRes] = await Promise.all([
        fetch("/api/usage"),
        fetch("/api/history"),
        fetch("/api/payments/my-requests"),
      ]);
      if (usageRes.ok) setUsage(await usageRes.json());
      if (historyRes.ok) {
        const h = await historyRes.json();
        setValidations(h.validations || []);
      }
      if (payRes.ok) {
        const p = await payRes.json();
        setPaymentRequests(p.requests || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const plan = usage?.plan || "free";
  const isPaid = plan === "pro" || plan === "elite" || plan === "visionary";
  const isUnlimited = usage?.limit === "Unlimited";
  const limitValue = typeof usage?.limit === "number" ? usage.limit : 3;
  const holderName = (user?.displayName || user?.email?.split("@")[0] || "FOUNDER").toUpperCase();
  const cardDigits =
    plan === "visionary" || plan === "elite"
      ? "••••  ••••  ••••  8888"
      : plan === "pro"
      ? "••••  ••••  ••••  0010"
      : "••••  ••••  ••••  0003";
  const quotaLabel = isUnlimited ? "UNLIMITED" : plan === "pro" ? "10 / DAY" : "3 LIFETIME";

  const avgScore = useMemo(() => {
    if (validations.length === 0) return 0;
    const total = validations.reduce((s, v) => s + (v.result?.overallScore || 0), 0);
    return Math.round(total / validations.length);
  }, [validations]);

  const topScore = useMemo(() => {
    if (validations.length === 0) return 0;
    return Math.max(...validations.map((v) => v.result?.overallScore || 0));
  }, [validations]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return validations
      .filter((v) => !q || v.ideaText?.toLowerCase().includes(q))
      .sort((a, b) =>
        sortByScore
          ? (b.result?.overallScore || 0) - (a.result?.overallScore || 0)
          : (b.createdAt || "").localeCompare(a.createdAt || "")
      );
  }, [validations, searchQuery, sortByScore]);

  const comparedItems = useMemo(
    () =>
      compareIds
        .map((id) => validations.find((v) => v.id === id))
        .filter((v): v is ValidationDoc => Boolean(v)),
    [compareIds, validations]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleQuickValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickIdea.trim();
    if (trimmed.length < 20) {
      setQuickError("Enter at least 20 characters describing your idea.");
      return;
    }
    setQuickError("");
    setValidating(true);
    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          router.push("/pricing");
          return;
        }
        setQuickError(data.error || "Validation failed. Please try again.");
        return;
      }
      router.push(data.showUpgradePopup ? `/validate/${data.validationId}?upgrade=1` : `/validate/${data.validationId}`);
    } catch {
      setQuickError("Network error. Please try again.");
    } finally {
      setValidating(false);
    }
  };

  const handleExportCsv = () => {
    if (validations.length === 0) return;
    const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = validations.map((v) => [
      new Date(v.createdAt).toISOString().split("T")[0],
      v.ideaText,
      v.result?.overallScore ?? "",
      v.result?.startupArchetype?.type ?? "",
    ]);
    const csv = ["Date,Idea,Score,Archetype", ...rows.map((r) => r.map(esc).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "ideaprobe-reports.csv";
    a.click();
  };

  return (
    <AuthGuard>
      <div
        className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-24 pb-16 px-5 sm:px-8"
        style={{
          backgroundImage:
            "radial-gradient(75% 45% at 50% 0%, rgba(255, 255, 255, 0.42) 0%, rgba(234, 234, 231, 0) 70%)",
        }}
      >
        <div className="max-w-6xl mx-auto space-y-10">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
            <div>
              <p className="text-[11px] text-[#767E85] tracking-[0.02em] mb-1">
                {user?.email}
              </p>
              <h1 className="text-[32px] sm:text-[40px] font-normal leading-[1.06] tracking-[-0.03em]">
                Workspace <span className="text-[#767E85]">overview</span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[11px] font-medium transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3DA885]" />
                  Admin
                </Link>
              )}
              <Link
                href={isPaid ? "/billing" : "/pricing"}
                className="inline-flex items-center px-3.5 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[11px] font-medium transition-colors"
              >
                {isPaid ? "Billing" : "Upgrade"}
              </Link>
              <Link
                href="/validate"
                className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1d1d1d] text-white text-[11px] font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                New validation
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#686C70]" />
            </div>
          ) : (
            <>
              {/* Membership Card + 4 Hairline Stat Cells */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-5 flex flex-col items-center md:items-start">
                  <DashboardCard
                    plan={plan}
                    holderName={holderName}
                    email={user?.email || ""}
                    cardDigits={cardDigits}
                    quotaLabel={quotaLabel}
                  />
                </div>

                <dl className="md:col-span-7 grid grid-cols-2 border-t border-l border-black/[0.08] bg-white/75">
                  {[
                    ["Ideas tested", String(validations.length)],
                    ["Average score", validations.length ? `${avgScore}/100` : "—"],
                    ["Top score", validations.length ? `${topScore}/100` : "—"],
                    [plan === "free" ? "Free validations used" : "Used today", isUnlimited ? `${usage?.used || 0} / ∞` : `${usage?.used || 0} / ${limitValue}`],
                  ].map(([label, val]) => (
                    <div key={label} className="p-5 border-r border-b border-black/[0.08]">
                      <dt className="text-[11px] text-[#767E85]">{label}</dt>
                      <dd className="mt-1.5 text-[24px] font-normal tracking-[-0.02em] tabular-nums text-[#111111]">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Quick Validate Bar */}
              <form
                onSubmit={handleQuickValidate}
                className="border-t border-b border-black/[0.08] py-6 space-y-2.5"
              >
                <label htmlFor="dash-quick-idea" className="block text-[12px] text-[#686C70]">
                  Quick validate a new idea
                </label>
                <div className="flex flex-col sm:flex-row items-stretch">
                  <div className="relative flex-1 min-w-0 bg-white border border-black/[0.08] sm:border-r-0 rounded-t-[2px] sm:rounded-l-[2px] sm:rounded-tr-none flex items-center focus-within:border-black/25">
                    <input
                      id="dash-quick-idea"
                      type="text"
                      value={quickIdea}
                      onChange={(e) => {
                        setQuickIdea(e.target.value);
                        if (quickError) setQuickError("");
                      }}
                      placeholder="Describe your startup idea (20+ characters)..."
                      className="w-full bg-transparent pl-3.5 pr-9 py-2.5 text-[12px] text-[#111111] placeholder:text-[#6E7276] focus:outline-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-4 h-4 rounded-full"
                    >
                      <svg viewBox="0 0 20 20" className="w-full h-full">
                        <circle cx="10" cy="10" r="9.4" fill="#E6F6F0" stroke="#9EDCC7" strokeWidth="0.8" />
                        <path d="M12.8 7.5a3.5 3.5 0 1 0 0 5" fill="none" stroke="#3DA885" strokeWidth="1.9" strokeLinecap="round" />
                        <circle cx="10.2" cy="10" r="1.4" fill="#7CC9B0" />
                      </svg>
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={validating}
                    className="bg-[#080808] hover:bg-[#1d1d1d] text-white px-5 py-2.5 rounded-b-[2px] sm:rounded-r-[2px] sm:rounded-bl-none text-[11px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {validating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Validate
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
                {quickError && <p className="text-[11px] text-[#9e3330]">{quickError}</p>}
              </form>

              {/* Side-by-Side Comparison */}
              {comparedItems.length === 2 && (
                <div className="bg-white border border-black/[0.1] rounded-[4px] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium">Side-by-side comparison</span>
                    <button
                      type="button"
                      onClick={() => setCompareIds([])}
                      className="text-[11px] text-[#686C70] hover:text-[#111111] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Clear
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {comparedItems.map((item) => {
                      const score = item.result?.overallScore ?? 0;
                      const verdict =
                        score >= 70 ? "Strong Go" : score >= 45 ? "Pivot Recommended" : "High Risk · Rethink";
                      return (
                        <div key={item.id} className="p-4 bg-[#EAEAE7]/50 border border-black/[0.08] rounded-[2px] space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[12px] font-medium text-[#111111] line-clamp-2">{item.ideaText}</p>
                            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-[2px] bg-white border border-black/[0.1] shrink-0">
                              {verdict}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between">
                            <p className="text-[26px] font-normal tabular-nums">{score}/100</p>
                            <span className="text-[11px] text-[#686C70]">{formatDateIN(item.createdAt)}</span>
                          </div>
                          <div className="h-1.5 bg-black/[0.08]">
                            <div className="h-full bg-[#080808]" style={{ width: `${score}%` }} />
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                            <div className="bg-white border border-black/[0.06] p-2 rounded-[2px]">
                              <span className="text-[#767E85] block">Market</span>
                              <span className="font-semibold">{item.result?.marketSize?.score ?? 0}/10</span>
                            </div>
                            <div className="bg-white border border-black/[0.06] p-2 rounded-[2px]">
                              <span className="text-[#767E85] block">Risk</span>
                              <span className="font-semibold">{item.result?.riskAssessment?.score ?? 0}/10</span>
                            </div>
                            <div className="bg-white border border-black/[0.06] p-2 rounded-[2px]">
                              <span className="text-[#767E85] block">Feasible</span>
                              <span className="font-semibold">{item.result?.feasibility?.score ?? 0}/10</span>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#686C70] line-clamp-3 leading-relaxed">
                            {item.result?.recommendation || "No recommendation recorded."}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Saved Validations List */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-[18px] font-normal tracking-[-0.02em]">
                    Saved reports
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#686C70] absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search ideas..."
                        className="pl-8 pr-3 h-8 bg-white border border-black/[0.08] rounded-[2px] text-[11px] focus:outline-none focus:border-black/25"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSortByScore(!sortByScore)}
                      className="px-3 h-8 bg-white border border-black/[0.08] hover:border-black/25 rounded-[2px] text-[11px] cursor-pointer"
                    >
                      {sortByScore ? "Newest first" : "Sort by score"}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={validations.length === 0}
                      className="px-3 h-8 bg-white border border-black/[0.08] hover:border-black/25 rounded-[2px] text-[11px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  </div>
                </div>

                {filtered.length === 0 ? (
                  <div className="bg-white border border-black/[0.08] rounded-[4px] p-8 text-center text-[13px] text-[#686C70]">
                    {validations.length === 0
                      ? "No ideas tested yet. Use Quick Validate above to run your first check."
                      : "No ideas match your search."}
                  </div>
                ) : (
                  <ul className="divide-y divide-black/[0.08] bg-white border border-black/[0.08] rounded-[4px]">
                    {filtered.map((v) => (
                      <li key={v.id} className="flex items-center gap-3 px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={compareIds.includes(v.id)}
                          onChange={() => toggleCompare(v.id)}
                          aria-label="Select to compare"
                          className="h-3.5 w-3.5 accent-[#080808] cursor-pointer"
                        />
                        <Link
                          href={`/validate/${v.id}`}
                          className="flex-1 min-w-0 truncate text-[13px] text-[#111111] hover:underline"
                        >
                          {v.ideaText}
                        </Link>
                        <span className="text-[11px] text-[#767E85] hidden sm:inline">
                          {formatDateIN(v.createdAt)}
                        </span>
                        <span className="text-[13px] font-medium tabular-nums">
                          {v.result?.overallScore ?? 0}/100
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Bottom Row: UPI Upgrade Requests & Sign Out */}
              <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-black/[0.08]">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium">UPI upgrade requests</span>
                    {usage?.plan === "visionary" || usage?.plan === "elite" ? (
                      <Link href="/billing" className="text-[11px] text-[#686C70] hover:text-[#111111] underline">
                        View Billing
                      </Link>
                    ) : (
                      <Link href="/pricing" className="text-[11px] text-[#686C70] hover:text-[#111111] underline">
                        Upgrade via UPI
                      </Link>
                    )}
                  </div>
                  {paymentRequests.length === 0 ? (
                    <p className="text-[12px] text-[#686C70]">No upgrade requests submitted.</p>
                  ) : (
                    <div className="space-y-2">
                      {paymentRequests.slice(0, 3).map((r) => (
                        <div
                          key={r.id}
                          className="bg-white border border-black/[0.08] rounded-[2px] px-3 py-2 flex items-center justify-between text-[12px]"
                        >
                          <span className="capitalize">
                            {r.plan} — ₹{Number(r.amount).toLocaleString("en-IN")}
                          </span>
                          <span className="capitalize font-medium text-[#206b53]">
                            {r.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex sm:justify-end items-end">
                  <button
                    onClick={signOut}
                    className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-[#9e3330] text-[11px] text-[#9e3330] font-medium cursor-pointer transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
