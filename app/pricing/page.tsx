"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Check,
  Sparkles,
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
} from "lucide-react";

const UPI_ID = "trishank@superyes";

const plans = [
  {
    name: "Free",
    price: "₹0",
    annualPrice: "₹0",
    amount: 0,
    annualAmount: 0,
    period: "forever",
    annualPeriod: "forever",
    description: "Perfect for testing the waters",
    features: [
      "3 validations per day",
      "Competitor scan",
      "Risk score",
      "Basic report",
    ],
    priceId: "free" as const,
    popular: false,
  },
  {
    name: "Pro",
    price: "₹900",
    annualPrice: "₹750",
    amount: 900,
    annualAmount: 750 * 12,
    period: "/month",
    annualPeriod: "/mo, billed annually (₹9,000/yr)",
    description: "For serious founders building real products",
    features: [
      "10 validations per day",
      "Deep web search",
      "Full PDF report",
      "CSV competitor/risk export",
      "Priority analysis",
    ],
    priceId: "pro" as const,
    popular: true,
  },
  {
    name: "Visionary",
    price: "₹24,999",
    annualPrice: "₹19,999",
    amount: 24999,
    annualAmount: 19999,
    period: "/year",
    annualPeriod: "/yr, billed annually",
    description: "Yearly membership for power users",
    features: [
      "Unlimited validations",
      "Advanced Reasoning AI (Gemini 2.5 Pro)",
      "Deep-dive SWOT Analysis",
      "Actionable Pivot Suggestions",
      "Full PDF & CSV export",
      "Priority founder support",
    ],
    priceId: "visionary" as const,
    popular: false,
  },
];

const faqs = [
  {
    q: "Do I need a credit card for the free plan?",
    a: "No. You can sign up and validate 3 ideas per day completely free without entering any payment details.",
  },
  {
    q: "How do I pay and get upgraded?",
    a: "Click Upgrade on your chosen plan, tap 'Pay via UPI App' to pay trishank@superyes using GPay, PhonePe, Paytm, or any UPI app, then upload your payment screenshot. Your plan activates as soon as the admin approves it.",
  },
  {
    q: "How does the AI search the web?",
    a: "We use Gemini AI equipped with Google Search grounding. It actively searches for your specific idea, finds live competitors, and extracts market data on the fly.",
  },
  {
    q: "What is the difference between standard and advanced AI?",
    a: "Our Free and Pro tiers use Gemini 2.5 Flash for fast, comprehensive validations. The Visionary plan utilizes Google's state-of-the-art reasoning model (Gemini 2.5 Pro) to perform ultra-deep logical deductions and SWOT analysis.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. You can manage your subscription or cancel anytime. Contact support@ideaprobe.io and we'll handle it immediately. No questions asked.",
  },
  {
    q: "What's in the PDF report?",
    a: "The Pro and Visionary plans include a downloadable PDF containing your full scorecard, competitor links, risk mitigation strategies, and an executive summary. Perfect for sharing with co-founders or investors.",
  },
];

interface PaymentRequestSummary {
  id: string;
  plan: string;
  annual: boolean;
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

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isAnnual, setIsAnnual] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<(typeof plans)[number] | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utr, setUtr] = useState("");
  const [screenshotDataUrl, setScreenshotDataUrl] = useState("");
  const [screenshotName, setScreenshotName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalSuccess, setModalSuccess] = useState(false);

  const [myRequests, setMyRequests] = useState<PaymentRequestSummary[]>([]);

  const fetchMyRequests = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/payments/my-requests");
      if (res.ok) {
        const data = await res.json();
        setMyRequests(data.requests || []);
      }
    } catch {
      // silent
    }
  }, [user]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const handleSelectPlan = (plan: (typeof plans)[number]) => {
    if (!user) {
      router.push("/signup");
      return;
    }
    if (plan.priceId === "free") {
      router.push("/dashboard");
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
          plan: selectedPlan.priceId,
          annual: isAnnual,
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
      await fetchMyRequests();
    } catch {
      setModalError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const payableAmount = selectedPlan
    ? isAnnual
      ? selectedPlan.annualAmount
      : selectedPlan.amount
    : 0;

  const upiDeepLink = selectedPlan
    ? `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent("IdeaProbe")}&am=${payableAmount}&cu=INR&tn=${encodeURIComponent(`IdeaProbe ${selectedPlan.name} Plan${isAnnual ? " (Annual)" : ""}`)}`
    : "";

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14 relative">
          {user && (
            <button
              onClick={() => router.push("/dashboard")}
              className="absolute right-0 top-0 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors"
            >
              Dashboard →
            </button>
          )}
          <p className="text-[11px] text-[#767E85] uppercase tracking-[0.06em] mb-3">Plans &amp; UPI Upgrade</p>
          <h1 className="text-[36px] sm:text-[44px] font-normal leading-[1.06] tracking-[-0.03em] text-[#111111] mb-4">
            Simple, honest <span className="text-[#767E85]">pricing</span>
          </h1>
          <p className="text-[#686C70] text-[14px] max-w-xl mx-auto mb-8">
            Start free. Pay directly via UPI when you&apos;re ready to upgrade —
            your plan activates once verified by admin.
          </p>

          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm font-medium transition-colors ${!isAnnual ? "text-foreground" : "text-foreground-tertiary"}`}>Monthly</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              aria-label="Toggle annual billing"
              className="relative w-14 h-7 rounded-full bg-background-secondary border border-border p-1 transition-colors hover:border-primary/50"
            >
              <div
                className={`w-5 h-5 rounded-full gradient-primary transition-all duration-300 shadow-md ${isAnnual ? "translate-x-7" : "translate-x-0"}`}
              />
            </button>
            <span className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${isAnnual ? "text-foreground" : "text-foreground-tertiary"}`}>
              Annually <span className="text-[10px] uppercase font-bold bg-success/15 text-success px-1.5 py-0.5 rounded-full">Save 20%</span>
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-white border rounded-[4px] p-7 transition-colors duration-150 flex flex-col justify-between ${
                plan.popular
                  ? "border-[#080808]"
                  : "border-black/[0.08]"
              }`}
            >
              <div>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-[2px] bg-[#080808] text-white text-[10px] font-medium uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Popular
                  </div>
                )}

                <div className="mb-8">
                  <div className="flex items-center gap-2 mb-2">
                    {plan.popular && <Zap className="w-6 h-6 text-primary" />}
                    <h2 className="text-2xl font-bold">{plan.name}</h2>
                  </div>
                  <p className="text-foreground-secondary">{plan.description}</p>
                </div>

                <div className="mb-8">
                  <span className="text-5xl font-bold">{isAnnual ? plan.annualPrice : plan.price}</span>
                  <span className="text-foreground-secondary text-sm ml-1">
                    {isAnnual ? plan.annualPeriod : plan.period}
                  </span>
                </div>

                <ul className="space-y-4 mb-10">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <div className={`mt-1 rounded-full p-0.5 ${plan.popular ? "bg-primary/20 text-primary" : "bg-success/20 text-success"}`}>
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-foreground-secondary">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-2.5 rounded-[2px] font-medium text-[12px] transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  plan.popular
                    ? "bg-[#080808] text-white hover:bg-[#1D1D1D]"
                    : "bg-[#EAEAE7]/70 text-[#111111] border border-black/[0.12] hover:border-black/30"
                }`}
              >
                {plan.name === "Free" ? (user ? "Continue Free" : "Get Started") : `Upgrade to ${plan.name}`}
              </button>
            </div>
          ))}
        </div>

        {user && myRequests.length > 0 && (
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-xl font-bold mb-4">Your Upgrade Requests</h2>
            <div className="space-y-3">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-border"
                >
                  <div>
                    <p className="font-semibold capitalize">
                      {req.plan} Plan{req.annual ? " (Annual)" : ""} — ₹
                      {Number(req.amount).toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-foreground-tertiary">
                      Submitted {new Date(req.createdAt).toLocaleString()}
                      {req.utr ? ` · UTR: ${req.utr}` : ""}
                    </p>
                  </div>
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
                      <AlertCircle className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="max-w-3xl mx-auto mb-24">
          <div className="glass-light rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 border border-primary/20 bg-primary/5 relative overflow-hidden">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-lg">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-lg font-bold text-foreground mb-1">Direct UPI Payment</h3>
              <p className="text-foreground-secondary text-sm mb-3">
                Select a plan above to open your UPI app, pay to the ID below, and upload your screenshot for admin approval.
              </p>
              <div className="inline-flex items-center gap-2 bg-background/80 px-4 py-2 rounded-xl border border-white/10 font-mono text-primary-light font-bold">
                <span>{UPI_ID}</span>
                <button
                  onClick={handleCopyUpi}
                  className="text-foreground-secondary hover:text-foreground transition-colors"
                  title="Copy UPI ID"
                >
                  {copiedUpi ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i} className="glass-light rounded-2xl p-6 sm:p-8 flex gap-4 items-start border border-white/5">
                <HelpCircle className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-foreground">{faq.q}</h3>
                  <p className="text-foreground-secondary leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass rounded-3xl p-6 sm:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-border relative">
            <button
              onClick={() => setSelectedPlan(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 text-foreground-tertiary hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {modalSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-success/15 text-success flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-bold">Payment Proof Submitted!</h2>
                <p className="text-foreground-secondary text-sm max-w-sm mx-auto">
                  We received your screenshot for the <strong className="text-foreground">{selectedPlan.name}</strong> plan (₹{payableAmount.toLocaleString("en-IN")}). Once the admin approves it, your account will be upgraded automatically.
                </p>
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="px-6 py-3 rounded-xl gradient-primary text-white font-semibold"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-1">Upgrade to {selectedPlan.name}</h2>
                <p className="text-foreground-secondary text-sm mb-6">
                  Step 1: Pay <strong className="text-foreground">₹{payableAmount.toLocaleString("en-IN")}</strong> via UPI. Step 2: Upload your payment screenshot below.
                </p>

                <div className="rounded-2xl bg-background/80 border border-border p-4 mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-foreground-tertiary uppercase font-semibold">UPI ID</span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      {copiedUpi ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-success" />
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
                  <p className="font-mono text-lg font-bold text-primary-light select-all">{UPI_ID}</p>
                  <a
                    href={upiDeepLink}
                    className="w-full py-3 px-4 rounded-xl gradient-primary text-white font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Pay ₹{payableAmount.toLocaleString("en-IN")} via UPI App
                  </a>
                </div>

                <form onSubmit={handleSubmitProof} className="space-y-4">
                  <div>
                    <label htmlFor="utr-input" className="block text-sm font-medium text-foreground-secondary mb-1.5">
                      UTR / Transaction ID (optional)
                    </label>
                    <input
                      id="utr-input"
                      type="text"
                      value={utr}
                      onChange={(e) => setUtr(e.target.value)}
                      placeholder="e.g. 432156789012"
                      className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder:text-foreground-tertiary focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground-secondary mb-1.5">
                      Payment Screenshot <span className="text-danger">*</span>
                    </label>
                    <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-border hover:border-primary/60 rounded-2xl p-4 cursor-pointer transition-colors bg-background/50">
                      <Upload className="w-6 h-6 text-primary mb-2" />
                      <span className="text-sm text-foreground-secondary text-center">
                        {screenshotName ? screenshotName : "Click to upload payment screenshot (PNG/JPG)"}
                      </span>
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    {screenshotDataUrl && (
                      <div className="mt-3 rounded-xl overflow-hidden border border-border max-h-48 flex items-center justify-center bg-black/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={screenshotDataUrl} alt="Payment proof preview" className="max-h-48 object-contain" />
                      </div>
                    )}
                  </div>

                  {modalError && (
                    <div className="text-sm text-danger bg-danger/10 px-4 py-2.5 rounded-lg">{modalError}</div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !screenshotDataUrl}
                    className="w-full py-3 rounded-xl bg-primary hover:bg-primary-light text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
