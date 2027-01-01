"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  APPROVAL_WINDOW,
  PLAN_LIST,
  PLANS,
  SUPPORT_EMAIL,
  UPI_ID,
  normalizePlanId,
  type PlanConfig,
  type PlanId,
} from "@/lib/plans";
import { formatDateIN } from "@/lib/normalize-validation";
import {
  Check,
  Zap,
  Loader2,
  HelpCircle,
  Copy,
  CheckCircle2,
  Upload,
  X,
  ExternalLink,
  Clock,
  AlertCircle,
  Crown,
  ArrowRight,
} from "lucide-react";

const faqs = [
  {
    q: "Do I need a credit card for the Free plan?",
    a: `No. You can sign up and run ${PLANS.free.limitLabel} completely free without any payment details.`,
  },
  {
    q: "How do I pay and get upgraded?",
    a: `Click Upgrade on your chosen plan, tap your UPI app button (Google Pay, PhonePe, Paytm or CRED) to send the one-time amount to ${UPI_ID} using GPay, PhonePe, Paytm, or any UPI app, then upload your payment screenshot. Admin reviews requests within ${APPROVAL_WINDOW}, and your lifetime plan activates immediately upon approval.`,
  },
  {
    q: "Are Pro and Visionary one-time lifetime plans?",
    a: `Yes. Pro (${PLANS.pro.priceLabel}) and Visionary (${PLANS.visionary.priceLabel}) are one-time lifetime upgrades with no recurring charges or auto-renewals.`,
  },
  {
    q: "What happens if my payment proof is rejected or I need a refund?",
    a: `If a screenshot is unclear or doesn't match a received transfer, your request is marked rejected and you can upload a clear screenshot again. If you were charged in error or your plan wasn't activated, email ${SUPPORT_EMAIL} within 7 days with your UTR for a full refund.`,
  },
  {
    q: "What is included in PDF & CSV exports?",
    a: "Pro and Visionary accounts can download the full validation report as a formatted PDF and export all dimension scores, competitors, risks, and action steps as a CSV file.",
  },
];

interface PaymentRequestSummary {
  id: string;
  plan: string;
  amount: number;
  utr: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const PLAN_RANK: Record<PlanId, number> = { free: 0, pro: 1, visionary: 2 };

export default function PricingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [currentPlan, setCurrentPlan] = useState<PlanId | null>(null);
  const [planLoading, setPlanLoading] = useState(true);

  const [selectedPlan, setSelectedPlan] = useState<PlanConfig | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utr, setUtr] = useState("");
  const [screenshotDataUrl, setScreenshotDataUrl] = useState("");
  const [screenshotName, setScreenshotName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // On iPhone, a generic upi:// link opens WhatsApp instead of a UPI app
    // chooser, so iOS needs one button per UPI app with its own scheme.
    setIsIOS(/iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const [myRequests, setMyRequests] = useState<PaymentRequestSummary[]>([]);

  const fetchAccountBilling = useCallback(async () => {
    if (authLoading) return;
    if (!user) {
      setCurrentPlan(null);
      setPlanLoading(false);
      return;
    }
    setPlanLoading(true);
    try {
      const [reqRes, usageRes] = await Promise.all([
        fetch("/api/payments/my-requests"),
        fetch("/api/usage"),
      ]);
      if (reqRes.ok) {
        const data = await reqRes.json();
        setMyRequests(data.requests || []);
      }
      if (usageRes.ok) {
        const usageData = await usageRes.json();
        setCurrentPlan(normalizePlanId(usageData.plan));
      } else {
        setCurrentPlan("free");
      }
    } catch {
      setCurrentPlan("free");
    } finally {
      setPlanLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    fetchAccountBilling();
  }, [fetchAccountBilling]);

  const isResolving =
    authLoading || (Boolean(user) && (planLoading || currentPlan === null));

  const handleSelectPlan = (plan: PlanConfig) => {
    if (isResolving) return;
    if (!user) {
      router.push("/signup");
      return;
    }
    if (plan.id === "free") {
      return;
    }
    if (currentPlan && PLAN_RANK[currentPlan] >= PLAN_RANK[plan.id]) {
      return;
    }
    setSelectedPlan(plan);
    setUtr("");
    setScreenshotDataUrl("");
    setScreenshotName("");
    setModalError("");
    setModalSuccess(false);
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setModalError("Please select an image file (PNG, JPG, WebP).");
      return;
    }
    setModalError("");
    try {
      const compressed = await compressImageToDataUrl(file);
      if (compressed.length > 900_000) {
        setModalError("Screenshot is still too large after compression. Please upload a smaller image.");
        return;
      }
      setScreenshotDataUrl(compressed);
      setScreenshotName(file.name);
    } catch {
      setModalError("Could not process image. Please try another file.");
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    if (!screenshotDataUrl) {
      setModalError("Please upload your payment screenshot before submitting.");
      return;
    }
    setSubmitting(true);
    setModalError("");
    try {
      const res = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: selectedPlan.id,
          annual: false,
          utr: utr.trim(),
          screenshot: screenshotDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to submit payment proof.");
        return;
      }
      setModalSuccess(true);
      await fetchAccountBilling();
    } catch {
      setModalError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const payableAmount = selectedPlan ? selectedPlan.priceInr : 0;

  const upiParams = selectedPlan
    ? `pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent("IdeaProbe")}&am=${payableAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`IdeaProbe ${selectedPlan.name} Lifetime`)}`
    : "";
  const upiDeepLink = selectedPlan ? `upi://pay?${upiParams}` : "";
  const upiAppLinks = selectedPlan
    ? [
        { name: "Google Pay", href: `tez://upi/pay?${upiParams}` },
        { name: "PhonePe", href: `phonepe://pay?${upiParams}` },
        { name: "Paytm", href: `paytmmp://upi/pay?${upiParams}` },
        { name: "CRED", href: `credpay://upi/pay?${upiParams}` },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12 relative">
          {user && (
            <button
              onClick={() => router.push("/dashboard")}
              className="hidden sm:inline-flex items-center gap-1 absolute right-0 top-0 text-xs font-mono uppercase tracking-wider text-[#686C70] hover:text-[#111111] transition-colors cursor-pointer"
            >
              Dashboard →
            </button>
          )}
          <p className="text-[11px] text-[#767E85] uppercase tracking-[0.06em] mb-3">
            Plans &amp; One-Time UPI Upgrade
          </p>
          <h1 className="text-[36px] sm:text-[44px] font-normal leading-[1.06] tracking-[-0.03em] text-[#111111] mb-4">
            Simple, lifetime <span className="text-[#767E85]">pricing</span>
          </h1>
          <p className="text-[#686C70] text-[14px] max-w-xl mx-auto">
            Start free. Pay once via UPI ({UPI_ID}) for lifetime Pro or Visionary access — no subscriptions or recurring fees.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {PLAN_LIST.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            const isLowerThanCurrent =
              currentPlan !== null && PLAN_RANK[currentPlan] > PLAN_RANK[plan.id];
            const disabled = isCurrent || isLowerThanCurrent;

            return (
              <div
                key={plan.id}
                className={`relative bg-white border rounded-[4px] p-7 transition-colors duration-150 flex flex-col justify-between ${
                  isCurrent
                    ? "border-[#206B53] ring-1 ring-[#206B53]/20"
                    : plan.popular
                    ? "border-[#080808]"
                    : "border-black/[0.08]"
                }`}
              >
                <div>
                  {isCurrent ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-[2px] bg-[#206B53] text-white text-[10px] font-medium uppercase tracking-wider">
                      Current Plan
                    </div>
                  ) : plan.popular ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-[2px] bg-[#080808] text-white text-[10px] font-medium uppercase tracking-wider">
                      Popular
                    </div>
                  ) : null}

                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      {plan.popular && <Zap className="w-5 h-5 text-[#111111]" />}
                      <h2 className="text-2xl font-bold">{plan.name}</h2>
                    </div>
                    <p className="text-sm text-[#686C70]">{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    <span className="text-4xl sm:text-5xl font-bold">{plan.priceLabel}</span>
                    <span className="text-[#686C70] text-sm ml-1.5">
                      {plan.billingLabel}
                    </span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <span className="mt-0.5 rounded-[2px] p-0.5 bg-[#EAEAE7] text-[#111111]">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[#383B3E]">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isResolving ? (
                  <div
                    aria-hidden="true"
                    className="w-full h-10 rounded-[2px] bg-[#EAEAE7] animate-pulse"
                  />
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    aria-disabled={disabled}
                    tabIndex={disabled ? -1 : undefined}
                    onClick={disabled ? undefined : () => handleSelectPlan(plan)}
                    className={`w-full h-12 px-4 rounded-[4px] font-semibold text-[13px] tracking-[-0.01em] transition-all duration-200 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#206B53] focus-visible:ring-offset-2 ${
                      disabled
                        ? "bg-[#EAEAE7] text-[#686C70] border border-black/[0.08] cursor-not-allowed pointer-events-none select-none"
                        : plan.id === "visionary"
                        ? "bg-gradient-to-r from-[#0D3B2E] to-[#206B53] text-white shadow-[0_10px_24px_rgba(32,107,83,0.28)] hover:shadow-[0_14px_30px_rgba(32,107,83,0.34)] hover:-translate-y-px active:translate-y-0 cursor-pointer"
                        : plan.id === "pro"
                        ? "bg-gradient-to-r from-[#080808] to-[#2B2E31] text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.28)] hover:-translate-y-px active:translate-y-0 cursor-pointer"
                        : "bg-white text-[#111111] border border-black/[0.22] hover:bg-[#111111] hover:text-white hover:-translate-y-px active:translate-y-0 cursor-pointer"
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Current Plan
                      </>
                    ) : isLowerThanCurrent ? (
                      `Included in ${PLANS[currentPlan!].name}`
                    ) : plan.id === "free" ? (
                      <>
                        Get Started Free
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        {plan.id === "visionary" ? (
                          <Crown className="w-4 h-4" />
                        ) : (
                          <Zap className="w-4 h-4" />
                        )}
                        Buy {plan.name} via UPI ({plan.priceLabel})
                        <ArrowRight className="w-4 h-4 opacity-80" />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {user && myRequests.length > 0 && (
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-xl font-bold mb-4">Your Upgrade Requests</h2>
            <div className="space-y-3">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white border border-black/[0.08] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold capitalize text-sm">
                      {req.plan} Lifetime Plan — ₹{Number(req.amount).toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-[#686C70]">
                      Submitted {formatDateIN(req.createdAt)}
                      {req.utr ? ` · UTR: ${req.utr}` : ""}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-[#EAEAE7]/70 border border-black/[0.12] text-[11px] font-medium capitalize text-[#111111]">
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
          </div>
        )}

        <div className="max-w-3xl mx-auto mb-16">
          <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-12 h-12 rounded-[2px] bg-[#080808] flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-lg font-bold text-[#111111] mb-1">Direct UPI Payment</h3>
              <p className="text-[#686C70] text-sm mb-3">
                Select a plan above to open your UPI app, pay to the ID below, and upload your screenshot for admin approval ({APPROVAL_WINDOW}).
              </p>
              <div className="inline-flex items-center gap-2 bg-[#EAEAE7] px-3.5 py-2 rounded-[2px] border border-black/[0.1] font-mono text-[#111111] font-semibold text-sm">
                <span>{UPI_ID}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="text-[#686C70] hover:text-[#111111] transition-colors cursor-pointer"
                  title="Copy UPI ID"
                >
                  {copiedUpi ? <CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-[#686C70] mt-3">
                Questions or refund support:{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#111111] underline">
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div id="faq" className="max-w-3xl mx-auto scroll-mt-24">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white border border-black/[0.08] rounded-[4px] p-6 flex gap-4 items-start">
                <HelpCircle className="w-5 h-5 text-[#111111] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-base mb-1.5 text-[#111111]">{faq.q}</h3>
                  <p className="text-sm text-[#686C70] leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white border border-black/[0.1] rounded-[4px] p-6 sm:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto relative text-[#111111]">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 text-[#686C70] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {modalSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold">Payment Proof Submitted</h2>
                <p className="text-[#686C70] text-sm max-w-sm mx-auto">
                  We received your screenshot for the <strong className="text-[#111111]">{selectedPlan.name}</strong> lifetime plan ({selectedPlan.priceLabel}). Admin will verify it within {APPROVAL_WINDOW}.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-6 py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-1">Upgrade to {selectedPlan.name}</h2>
                <p className="text-[#686C70] text-sm mb-6">
                  Step 1: Pay <strong className="text-[#111111]">{selectedPlan.priceLabel}</strong> (one-time) via UPI. Step 2: Upload your payment screenshot below.
                </p>

                <div className="rounded-[4px] bg-[#EAEAE7]/70 border border-black/[0.08] p-4 mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#767E85] uppercase font-semibold">UPI ID</span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="text-xs text-[#111111] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedUpi ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy ID
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-mono text-lg font-bold text-[#111111] select-all">{UPI_ID}</p>
                  {isIOS ? (
                    <>
                      <p className="text-[11px] text-[#686C70]">
                        Tap your UPI app to pay {selectedPlan.priceLabel}:
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {upiAppLinks.map((app) => (
                          <a
                            key={app.name}
                            href={app.href}
                            className="py-2.5 px-3 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            {app.name}
                          </a>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#686C70]">
                        Using another UPI app? Tap Copy ID above and pay {selectedPlan.priceLabel} to that UPI ID.
                      </p>
                    </>
                  ) : (
                    <a
                      href={upiDeepLink}
                      className="w-full py-2.5 px-4 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Pay {selectedPlan.priceLabel} via UPI App
                    </a>
                  )}
                </div>

                <form onSubmit={handleSubmitProof} className="space-y-4">
                  <div>
                    <label htmlFor="utr-input" className="block text-sm font-medium text-[#383B3E] mb-1.5">
                      UTR / Transaction ID (optional)
                    </label>
                    <input
                      id="utr-input"
                      type="text"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                      placeholder="e.g. 432156789012"
                      className="w-full px-3.5 py-2.5 rounded-[2px] bg-white border border-black/[0.12] text-[#111111] placeholder:text-[#767E85] focus:outline-none focus:border-[#080808]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#383B3E] mb-1.5">
                      Payment Screenshot <span className="text-[#DC2626]">*</span>
                    </label>
                    <label className="flex flex-col items-center justify-center w-full border border-dashed border-black/20 hover:border-black/40 rounded-[4px] p-4 cursor-pointer transition-colors bg-[#EAEAE7]/40">
                      <Upload className="w-5 h-5 text-[#111111] mb-2" />
                      <span className="text-sm text-[#686C70] text-center">
                        {screenshotName ? screenshotName : "Click to upload payment screenshot (PNG/JPG)"}
                      </span>
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    {screenshotDataUrl && (
                      <div className="mt-3 rounded-[4px] overflow-hidden border border-black/[0.08] max-h-48 flex items-center justify-center bg-[#EAEAE7]/50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={screenshotDataUrl} alt="Payment proof preview" className="max-h-48 object-contain" />
                      </div>
                    )}
                  </div>

                  {modalError && (
                    <div className="text-xs text-[#9E3330] bg-[#9E3330]/[0.06] border border-[#9E3330]/20 px-3.5 py-2.5 rounded-[2px]">
                      {modalError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !screenshotDataUrl}
                    className="w-full py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Payment Proof for Approval"
                    )}
                  </button>
                  <p className="text-[11px] text-center text-[#686C70]">
                    Payment help:{" "}
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#111111] underline">
                      {SUPPORT_EMAIL}
                    </a>
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
