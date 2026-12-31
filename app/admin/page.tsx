"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import { IdeaProbeLogo } from "@/components/IdeaProbeLogo";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldAlert,
  Clock,
  RefreshCw,
  ImageOff,
  LogOut,
} from "lucide-react";
import { formatDateIN } from "@/lib/normalize-validation";

interface AdminPaymentRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  plan: string;
  annual: boolean;
  amount: number;
  currency: string;
  upiId: string;
  utr: string;
  screenshot: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

type StatusFilter = "pending" | "approved" | "rejected" | "all";

function AdminPaymentsContent() {
  const { user, signOut } = useAuth();
  const [requests, setRequests] = useState<AdminPaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [filter, setFilter] = useState<StatusFilter>("pending");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/payments");
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load payment requests.");
        return;
      }
      setRequests(data.requests || []);
    } catch {
      setError("Network error while loading requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleAction = async (reqItem: AdminPaymentRequest, action: "approve" | "reject") => {
    if (action === "approve") {
      const ok = window.confirm(
        `Approve ${reqItem.plan.toUpperCase()} lifetime access for ${reqItem.userEmail}?\nAmount: ₹${Number(reqItem.amount).toLocaleString("en-IN")}\nSubmitted: ${formatDateIN(reqItem.createdAt)}\nUTR: ${reqItem.utr || "None"}`
      );
      if (!ok) return;
    }
    setActionLoading(`${reqItem.id}-${action}`);
    try {
      const res = await fetch(`/api/admin/payments/${reqItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Action failed.");
        return;
      }
      await fetchRequests();
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  const counts = useMemo(() => {
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    const totalInr = requests
      .filter((r) => r.status === "approved")
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    return { total: requests.length, pending, approved, rejected, totalInr };
  }, [requests]);

  const filtered = useMemo(() => {
    if (filter === "all") return requests;
    return requests.filter((r) => r.status === filter);
  }, [requests, filter]);

  if (forbidden) {
    return (
      <div className="min-h-screen bg-[#EAEAE7] text-[#111111] flex flex-col items-center justify-center px-4 pt-20 text-center">
        <ShieldAlert className="w-10 h-10 text-[#9E3330] mb-3" />
        <h1 className="text-[26px] font-normal tracking-[-0.02em] mb-2">
          Admin Access Only
        </h1>
        <p className="text-[13px] text-[#686C70] max-w-sm mb-6">
          Please sign in with your admin email (<strong>saitrishankb9@gmail.com</strong>) to review payments and grant Pro access.
        </p>
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-[2px] bg-[#080808] text-white text-[12px] font-medium hover:bg-[#1D1D1D] transition-colors"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111]">
      {/* Dedicated Admin Header */}
      <header className="border-b border-black/[0.08] bg-[#EAEAE7]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto h-14 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="inline-flex items-center gap-1.5 text-[17px] tracking-[-0.025em]">
              <IdeaProbeLogo className="w-[18px] h-[18px]" />
              <span>
                <span className="font-normal text-[#141414]">Idea</span>
                <span className="font-light text-[#383B3E]">Probe</span>
              </span>
            </Link>
            <span className="px-2 py-0.5 rounded-[2px] bg-[#080808] text-white text-[10px] font-mono uppercase tracking-wider">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.email && (
              <span className="hidden sm:inline text-[11px] font-mono text-[#686C70]">
                {user.email}
              </span>
            )}
            <Link
              href="/dashboard"
              className="px-3 h-8 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[11px] font-medium inline-flex items-center"
            >
              User Dashboard
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-[2px] border border-black/[0.12] bg-white hover:border-[#9E3330] text-[11px] font-medium text-[#9E3330] cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="py-10 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
          <div>
            <p className="text-[11px] text-[#767E85] uppercase tracking-[0.06em] mb-1">
              UPI Payment Verification
            </p>
            <h1 className="text-[32px] sm:text-[38px] font-normal leading-[1.06] tracking-[-0.03em]">
              Payment <span className="text-[#767E85]">approvals</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchRequests}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[11px] font-medium cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* 4 Summary Cells */}
        <dl className="grid grid-cols-2 md:grid-cols-4 border-t border-l border-black/[0.08] bg-white/80">
          {[
            ["Pending review", String(counts.pending)],
            ["Approved upgrades", String(counts.approved)],
            ["Total requests", String(counts.total)],
            ["Verified revenue", `₹${counts.totalInr.toLocaleString("en-IN")}`],
          ].map(([label, val]) => (
            <div key={label} className="p-5 border-r border-b border-black/[0.08]">
              <dt className="text-[11px] text-[#767E85]">{label}</dt>
              <dd className="mt-1 text-[24px] font-normal tracking-[-0.02em] tabular-nums">
                {val}
              </dd>
            </div>
          ))}
        </dl>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(["pending", "approved", "rejected", "all"] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 h-8 rounded-[2px] text-[11px] font-medium capitalize cursor-pointer border transition-colors ${
                filter === tab
                  ? "bg-[#080808] text-white border-[#080808]"
                  : "bg-white text-[#686C70] border-black/[0.1] hover:text-[#111111]"
              }`}
            >
              {tab} (
              {tab === "all"
                ? counts.total
                : tab === "pending"
                ? counts.pending
                : tab === "approved"
                ? counts.approved
                : counts.rejected}
              )
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-[2px] bg-[#9E3330]/10 border border-[#9E3330]/30 text-[#9E3330] text-[12px]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-7 h-7 text-[#686C70] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-black/[0.08] rounded-[4px] p-12 text-center text-[13px] text-[#686C70]">
            No {filter === "all" ? "" : filter} payment requests found.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((req) => (
              <div
                key={req.id}
                className="bg-white border border-black/[0.08] rounded-[4px] p-5 flex flex-col md:flex-row gap-6"
              >
                {req.screenshot && req.screenshot.startsWith("data:image/") && !brokenImages[req.id] ? (
                  <button
                    type="button"
                    onClick={() => setPreviewImage(req.screenshot)}
                    className="w-full md:w-44 h-44 rounded-[2px] overflow-hidden border border-black/[0.1] bg-[#EAEAE7] flex-shrink-0 hover:opacity-90 transition-opacity cursor-zoom-in"
                    title="Click to enlarge screenshot"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={req.screenshot}
                      alt={`Payment proof from ${req.userEmail}`}
                      onError={() => setBrokenImages((prev) => ({ ...prev, [req.id]: true }))}
                      className="w-full h-full object-contain bg-white"
                    />
                  </button>
                ) : (
                  <div className="w-full md:w-44 h-44 rounded-[2px] border border-[#9E3330]/25 bg-[#9E3330]/[0.04] flex flex-col items-center justify-center p-4 text-center flex-shrink-0">
                    <ImageOff className="w-6 h-6 text-[#9E3330] mb-2" />
                    <p className="text-[11px] font-medium text-[#9E3330]">
                      Screenshot missing or unreadable
                    </p>
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h2 className="text-[18px] font-medium capitalize">
                        {req.plan} Lifetime Plan — ₹
                        {Number(req.amount).toLocaleString("en-IN")}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-[#EAEAE7]/70 border border-black/[0.12] text-[11px] font-medium capitalize text-[#111111]">
                        {req.status === "approved" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                        ) : req.status === "rejected" ? (
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                        )}
                        {req.status}
                      </span>
                    </div>

                    <p className="text-[13px] text-[#111111]">
                      <strong>{req.userName}</strong> ({req.userEmail})
                    </p>
                    <p className="text-[12px] text-[#686C70] mt-1">
                      Submitted: {formatDateIN(req.createdAt)}
                      {req.utr ? ` · UTR: ${req.utr}` : " · No UTR provided"}
                    </p>
                    {req.reviewedAt && (
                      <p className="text-[11px] text-[#767E85] mt-1">
                        Reviewed: {formatDateIN(req.reviewedAt)} by{" "}
                        {req.reviewedBy}
                      </p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={() => handleAction(req, "approve")}
                        disabled={actionLoading !== null}
                        className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[11px] font-medium disabled:opacity-50 cursor-pointer transition-colors"
                      >
                        {actionLoading === `${req.id}-approve` ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#7CC9B0]" />
                        )}
                        Approve &amp; Grant {req.plan === "visionary" ? "Visionary" : "Pro"} Access
                      </button>
                      <button
                        onClick={() => handleAction(req, "reject")}
                        disabled={actionLoading !== null}
                        className="inline-flex items-center gap-1.5 px-4 h-9 rounded-[2px] border border-[#9E3330]/35 bg-white text-[#9E3330] text-[11px] font-medium hover:bg-[#9E3330]/5 disabled:opacity-50 cursor-pointer transition-colors"
                      >
                        {actionLoading === `${req.id}-reject` ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>

      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewImage}
            alt="Payment screenshot enlarged"
            className="max-w-full max-h-[90vh] rounded-[4px] shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard>
      <AdminPaymentsContent />
    </AuthGuard>
  );
}
