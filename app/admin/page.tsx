"use client";

import { useEffect, useState, useCallback } from "react";
import { AuthGuard } from "@/components/AuthGuard";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldAlert,
  Clock,
  RefreshCw,
} from "lucide-react";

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

function AdminPaymentsContent() {
  const [requests, setRequests] = useState<AdminPaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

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

  const handleAction = async (id: string, action: "approve" | "reject") => {
    setActionLoading(`${id}-${action}`);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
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

  if (forbidden) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="w-12 h-12 text-danger mb-4" />
        <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
        <p className="text-foreground-secondary">
          This page is restricted to IdeaProbe admins.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Payment Approvals</h1>
            <p className="text-foreground-secondary text-sm mt-1">
              Review UPI payment screenshots and approve plan upgrades.
            </p>
          </div>
          <button
            onClick={fetchRequests}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass border border-border hover:border-primary/40 text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-danger/10 text-danger text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center text-foreground-secondary">
            No payment requests submitted yet.
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req.id}
                className="glass rounded-2xl p-6 border border-border flex flex-col md:flex-row gap-6"
              >
                <button
                  type="button"
                  onClick={() => setPreviewImage(req.screenshot)}
                  className="w-full md:w-44 h-44 rounded-xl overflow-hidden border border-border bg-black/30 flex-shrink-0 hover:opacity-90 transition-opacity"
                  title="Click to enlarge"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={req.screenshot}
                    alt={`Payment proof from ${req.userEmail}`}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h2 className="text-lg font-bold capitalize">
                        {req.plan} Plan{req.annual ? " (Annual)" : ""} — ₹
                        {Number(req.amount).toLocaleString("en-IN")}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          req.status === "approved"
                            ? "bg-success/15 text-success"
                            : req.status === "rejected"
                            ? "bg-danger/15 text-danger"
                            : "bg-warning/15 text-warning"
                        }`}
                      >
                        {req.status === "approved" ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : req.status === "rejected" ? (
                          <XCircle className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-foreground-secondary">
                      <strong className="text-foreground">{req.userName}</strong>{" "}
                      ({req.userEmail})
                    </p>
                    <p className="text-xs text-foreground-tertiary mt-1">
                      Submitted: {new Date(req.createdAt).toLocaleString()}
                      {req.utr ? ` · UTR: ${req.utr}` : " · No UTR provided"}
                    </p>
                    {req.reviewedAt && (
                      <p className="text-xs text-foreground-tertiary mt-1">
                        Reviewed: {new Date(req.reviewedAt).toLocaleString()} by{" "}
                        {req.reviewedBy}
                      </p>
                    )}
                  </div>

                  {req.status === "pending" && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleAction(req.id, "approve")}
                        disabled={actionLoading !== null}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-success text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
                      >
                        {actionLoading === `${req.id}-approve` ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        Approve &amp; Upgrade
                      </button>
                      <button
                        onClick={() => handleAction(req.id, "reject")}
                        disabled={actionLoading !== null}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-danger/15 text-danger text-sm font-semibold hover:bg-danger/25 disabled:opacity-50 transition-colors"
                      >
                        {actionLoading === `${req.id}-reject` ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" />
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

      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewImage}
            alt="Payment screenshot enlarged"
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl"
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
