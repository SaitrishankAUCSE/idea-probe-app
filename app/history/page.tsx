/* ============================================
   HISTORY PAGE — app/history/page.tsx
   ============================================
   
   🎓 TEACHING NOTES:
   
   This page shows ALL past validations for the user.
   It demonstrates:
   1. Fetching a list from Firestore
   2. Empty states (what to show when there's no data)
   3. Conditional rendering based on data
   
   Empty states are CRUCIAL for UX. A blank page with "No data"
   makes users feel lost. Instead, we show a friendly message
   and a CTA to create their first validation.
   ============================================ */

"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/AuthGuard";
import Link from "next/link";
import {
  Loader2,
  Radar,
  Clock,
  TrendingUp,
  Search,
  ArrowRight,
} from "lucide-react";
import type { ValidationDoc } from "@/types";

/* Color helper for scores */
function getScoreColor(score: number): string {
  if (score >= 70) return "text-success";
  if (score >= 40) return "text-warning";
  return "text-danger";
}

function getScoreBg(score: number): string {
  return "bg-[#EAEAE7]/70 border border-black/[0.12] text-[#111111]";
}

export default function HistoryPage() {
  const { user } = useAuth();
  const [validations, setValidations] = useState<ValidationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "score-desc" | "score-asc">("newest");

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      try {
        const res = await fetch("/api/history");
        if (res.ok) {
          const data = await res.json();
          setValidations(data.validations || []);
        }
      } catch {
        // Silent fail
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  const formatHistoryDate = (val: string) => {
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return "—";
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  };

  /* Filter & deterministically sort validations */
  const filtered = [...validations]
    .filter((v) => v.ideaText.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const scoreDiff = (b.result?.overallScore ?? 0) - (a.result?.overallScore ?? 0);
      if (sortOrder === "score-desc" && scoreDiff !== 0) return scoreDiff;
      if (sortOrder === "score-asc" && scoreDiff !== 0) return -scoreDiff;
      const timeDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return a.id.localeCompare(b.id);
    });

  return (
    <AuthGuard>
      <div className="min-h-screen px-5 sm:px-8 pt-20 pb-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
                <Clock className="w-7 h-7 text-primary" />
                Validation History
              </h1>
              <p className="text-foreground-secondary mt-1">
                All your past idea validations
              </p>
            </div>
            <Link
              href="/validate"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white font-medium text-[12px] tracking-[0.01em] transition-colors"
            >
              <Radar className="w-3.5 h-3.5" />
              New Validation
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[40vh]">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : validations.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
              <div className="w-16 h-16 rounded-[4px] bg-[#EAEAE7] border border-black/[0.1] flex items-center justify-center mb-6">
                <Radar className="w-7 h-7 text-[#111111]" />
              </div>
              <h2 className="text-xl font-bold mb-2">No validations yet</h2>
              <p className="text-foreground-secondary mb-6 max-w-sm">
                Start by validating your first startup idea. It only takes 30
                seconds.
              </p>
              <Link
                href="/validate"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white font-medium text-[12px] tracking-[0.01em] transition-colors"
              >
                Validate Your First Idea
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <>
              {/* Search & Sort bar */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                {validations.length > 0 && (
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-tertiary" />
                    <input
                      type="text"
                      placeholder="Search your validations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 h-10 rounded-[2px] bg-white border border-black/[0.1] text-sm text-[#111111] placeholder:text-[#767E85] focus:outline-none focus:border-[#080808]"
                    />
                  </div>
                )}
                <select
                  aria-label="Sort validations"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
                  className="h-10 px-3 rounded-[2px] bg-white border border-black/[0.1] text-xs font-medium text-[#111111] focus:outline-none focus:border-[#080808] cursor-pointer"
                >
                  <option value="newest">Newest first</option>
                  <option value="score-desc">Highest score</option>
                  <option value="score-asc">Lowest score</option>
                </select>
              </div>

              {/* Validation list */}
              <div className="space-y-4">
                {filtered.map((validation, index) => (
                  <Link
                    key={validation.id}
                    href={`/validate/${validation.id}`}
                    className="block glass rounded-2xl p-6 transition-all duration-300 hover:scale-[1.01] hover:border-border-hover group animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      {/* Score badge */}
                      <div
                        className={`flex-shrink-0 w-14 h-14 rounded-xl ${getScoreBg(
                          validation.result.overallScore
                        )} flex items-center justify-center`}
                      >
                        <span
                          className={`text-xl font-bold ${getScoreColor(
                            validation.result.overallScore
                          )}`}
                        >
                          {validation.result.overallScore}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground font-medium line-clamp-2 group-hover:text-primary transition-colors">
                          {validation.ideaText}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-foreground-tertiary">
                          <span>
                            {formatHistoryDate(validation.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {validation.result.competition.competitors.length}{" "}
                            competitors
                          </span>
                        </div>
                      </div>

                      {/* Arrow */}
                      <ArrowRight className="w-4 h-4 text-foreground-tertiary group-hover:text-primary transition-all group-hover:translate-x-1 flex-shrink-0 mt-1" />
                    </div>
                  </Link>
                ))}
              </div>

              {/* No search results */}
              {filtered.length === 0 && searchQuery && (
                <p className="text-center text-foreground-secondary py-12">
                  No validations match &ldquo;{searchQuery}&rdquo;
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
