"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import {
  APPROVAL_WINDOW,
  PLAN_LIST,
  PLANS,
  SUPPORT_EMAIL,
  UPI_ID,
  normalizePlanId,
  type PlanId,
} from "@/lib/plans";
import { formatDateIN } from "@/lib/normalize-validation";
import { ReceiptPrinter } from "@/components/ui/receipt-printer";
import { downloadBillPdf } from "@/lib/bill-pdf";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  Loader2,
  Mail,
  Download,
} from "lucide-react";

interface UsageInfo {
  plan: string;
  used: number;
  limit: number | "Unlimited";
}

interface PaymentRequestSummary {
  id: string;
  plan: string;
  amount: number;
  utr: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const PLAN_RANK: Record<PlanId, number> = { free: 0, pro: 1, visionary: 2 };

function BillingContent() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [usage, setUsage] = useState<UsageInfo>({ plan: "free", used: 0, limit: 3 });
  const [requests, setRequests] = useState<PaymentRequestSummary[]>([]);

  const loadBilling = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [uRes, rRes] = await Promise.all([
        fetch("/api/usage"),
        fetch("/api/payments/my-requests"),
      ]);
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsage(uData);
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        setRequests(rData.requests || []);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const currentPlanId = normalizePlanId(usage.plan);
  const currentConfig = PLANS[currentPlanId];
  const approvedReq = requests.find((r) => r.status === "approved");

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-20 pb-16 px-5 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#767E85] mb-1">
              Billing &amp; Plan
            </p>
            <h1 className="text-[32px] font-normal tracking-[-0.03em]">
              Your <span className="text-[#767E85]">membership</span>
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-4 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[12px] font-medium"
          >
            Back to Dashboard
          </Link>
        </div>

        {loading ? (
          <div className="bg-white border border-black/[0.08] rounded-[4px] p-10 flex items-center justify-center gap-2 text-sm text-[#686C70]">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading billing details...
          </div>
        ) : (
          <>
            {/* Current Plan Card */}
            <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-black/[0.08]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[2px] bg-[#080808] text-white flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold">{currentConfig.name} Plan</h2>
                      <span className="px-2 py-0.5 rounded-[2px] bg-[#206B53] text-white text-[10px] font-mono uppercase">
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-[#686C70]">
                      {currentConfig.priceLabel} · {currentConfig.billingLabel}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] font-mono uppercase text-[#767E85]">{currentPlanId === "free" ? "Lifetime Usage" : "Today's Usage"}</p>
                  <p className="text-lg font-semibold tabular-nums">
                    {usage.limit === "Unlimited"
                      ? `${usage.used} used · Unlimited`
                      : `${usage.used} / ${usage.limit} used`}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 pt-5 text-sm">
                <div>
                  <p className="text-[11px] font-mono uppercase text-[#767E85]">Payment Method</p>
                  <p className="font-medium mt-0.5">
                    {currentPlanId === "free" ? "None required" : `One-time UPI (${UPI_ID})`}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase text-[#767E85]">Activated On</p>
                  <p className="font-medium mt-0.5">
                    {approvedReq ? formatDateIN(approvedReq.createdAt) : "Account default"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-mono uppercase text-[#767E85]">Validity</p>
                  <p className="font-medium mt-0.5">
                    {currentPlanId === "free" ? "3 validations total (lifetime)" : "Lifetime (no expiry)"}
                  </p>
                </div>
              </div>
            </div>

            {/* Available Upgrades */}
            <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-7">
              <h2 className="text-base font-semibold mb-4">Available Plans</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {PLAN_LIST.map((p) => {
                  const isCurrent = p.id === currentPlanId;
                  const isLower = PLAN_RANK[currentPlanId] > PLAN_RANK[p.id];
                  return (
                    <div
                      key={p.id}
                      className={`rounded-[4px] border p-4 flex flex-col justify-between gap-4 ${
                        isCurrent ? "border-[#206B53] bg-[#EAEAE7]/40" : "border-black/[0.08]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{p.name}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-[2px] bg-[#206B53] text-white">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xl font-bold mt-2">
                          {p.priceLabel}
                          <span className="text-xs font-normal text-[#686C70] ml-1">
                            {p.billingLabel}
                          </span>
                        </p>
                        <p className="text-xs text-[#686C70] mt-1">{p.limitLabel}</p>
                      </div>

                      {isCurrent ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2 rounded-[2px] bg-[#EAEAE7] text-[#686C70] text-xs font-medium cursor-not-allowed"
                        >
                          Current Plan
                        </button>
                      ) : isLower ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2 rounded-[2px] bg-[#EAEAE7] text-[#686C70] text-xs font-medium cursor-not-allowed"
                        >
                          Included
                        </button>
                      ) : (
                        <Link
                          href="/pricing"
                          className={`w-full h-10 rounded-[4px] text-white text-xs font-semibold flex items-center justify-center transition-all hover:-translate-y-px ${
                            p.id === "visionary"
                              ? "bg-gradient-to-r from-[#0D3B2E] to-[#206B53] shadow-[0_8px_20px_rgba(32,107,83,0.28)]"
                              : "bg-gradient-to-r from-[#080808] to-[#2B2E31] shadow-[0_8px_20px_rgba(0,0,0,0.2)]"
                          }`}
                        >
                          Upgrade to {p.name} ({p.priceLabel})
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment Requests History */}
            <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-7">
              <h2 className="text-base font-semibold mb-4">UPI Payment History</h2>
              {requests.length === 0 ? (
                <p className="text-sm text-[#686C70]">
                  No UPI payment proofs submitted yet. Upgrades via {UPI_ID} are reviewed within {APPROVAL_WINDOW}.
                </p>
              ) : (
                <div className="space-y-3">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-[4px] border border-black/[0.08] bg-[#EAEAE7]/30"
                    >
                      <div>
                        <p className="text-sm font-medium capitalize">
                          {req.plan} Lifetime — ₹{Number(req.amount).toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-[#686C70]">
                          Submitted {formatDateIN(req.createdAt)}
                          {req.utr ? ` · UTR: ${req.utr}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-white border border-black/[0.12] text-[11px] font-medium capitalize">
                        {req.status === "approved" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                        ) : req.status === "rejected" ? (
                          <AlertCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                        )}
                        {req.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-black/[0.08] text-xs text-[#686C70] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>Billing support:</span>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#111111] underline">
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>

            {/* Interactive Membership Receipt for Paid Users (Pro / Visionary) */}
            {(currentPlanId === "pro" || currentPlanId === "visionary") && (
              <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="space-y-2 max-w-sm">
                  <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#767E85]">
                    Official Billing Receipt
                  </p>
                  <h2 className="text-xl font-semibold text-[#111111]">
                    {currentConfig.name} Lifetime Bill
                  </h2>
                  <p className="text-sm text-[#686C70] leading-relaxed">
                    Your {currentConfig.name} membership is active. Pull the receipt down to tear it off, or download the bill as a PDF anytime.
                  </p>
                  <div className="pt-2 text-xs text-[#686C70] space-y-1 font-mono">
                    <p>Holder: {user?.displayName || user?.email}</p>
                    <p>Plan: {currentConfig.name} ({currentConfig.priceLabel})</p>
                    <p>Date: {approvedReq ? formatDateIN(approvedReq.createdAt) : formatDateIN(new Date())}</p>
                    {approvedReq?.utr && <p>UTR: {approvedReq.utr}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBillPdf({
                        planName: currentConfig.name,
                        amountInr: currentConfig.priceInr,
                        holder: user?.displayName || user?.email || "",
                        email: user?.email || undefined,
                        dateLabel: approvedReq ? formatDateIN(approvedReq.createdAt) : formatDateIN(new Date()),
                        orderNumber: approvedReq?.utr
                          ? approvedReq.utr.slice(-6).toUpperCase()
                          : approvedReq?.id
                          ? approvedReq.id.slice(0, 6).toUpperCase()
                          : currentPlanId.toUpperCase(),
                        utr: approvedReq?.utr || undefined,
                        upiId: UPI_ID,
                      })
                    }
                    className="mt-4 inline-flex items-center gap-2 px-4 h-10 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download bill (PDF)
                  </button>
                </div>

                <div className="flex justify-center w-full md:w-auto">
                  <ReceiptPrinter
                    store="IdeaProbe"
                    address={`UPI · ${UPI_ID}`}
                    date={approvedReq ? formatDateIN(approvedReq.createdAt) : formatDateIN(new Date())}
                    orderNumber={
                      approvedReq?.utr
                        ? approvedReq.utr.slice(-6).toUpperCase()
                        : approvedReq?.id
                        ? approvedReq.id.slice(0, 6).toUpperCase()
                        : currentPlanId.toUpperCase()
                    }
                    table={`${currentConfig.name} Lifetime`}
                    items={[
                      {
                        name: `${currentConfig.name} Lifetime Access`,
                        quantity: 1,
                        price: currentConfig.priceInr,
                      },
                    ]}
                    taxRate={0}
                    tips={[]}
                    defaultTip={0}
                    currency="INR"
                    message="Thank you for building with IdeaProbe"
                    autoPrint={true}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <AuthGuard>
      <BillingContent />
    </AuthGuard>
  );
}
