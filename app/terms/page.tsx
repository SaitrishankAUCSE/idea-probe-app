import type { Metadata } from "next";
import Link from "next/link";
import {
  APPROVAL_WINDOW,
  PLANS,
  SUPPORT_EMAIL,
  UPI_ID,
} from "@/lib/plans";

export const metadata: Metadata = {
  title: "Terms of Service — IdeaProbe",
  description: "Terms of Service for IdeaProbe.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-24 pb-16 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-10">
        <p className="text-[11px] font-mono uppercase tracking-wider text-[#767E85] mb-2">
          Legal · Effective 31/12/2026
        </p>
        <h1 className="text-3xl font-normal tracking-[-0.02em] mb-8">
          Terms of Service
        </h1>

        <div className="space-y-7 text-[14px] text-[#383B3E] leading-relaxed">
          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using IdeaProbe, you agree to be bound by these
              Terms of Service. If you do not agree to these terms, please do not
              use the service.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              2. Service Description
            </h2>
            <p>
              IdeaProbe provides AI-assisted startup idea analysis, market
              estimates, competitor scans, and risk assessments. All reports are
              for informational purposes only and do not constitute financial,
              legal, or investment advice.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              3. Plans &amp; Usage Limits
            </h2>
            <p>
              IdeaProbe offers three plans: <strong>{PLANS.free.name}</strong> ({PLANS.free.priceLabel} {PLANS.free.billingLabel}, {PLANS.free.limitLabel}),{" "}
              <strong>{PLANS.pro.name}</strong> ({PLANS.pro.priceLabel} {PLANS.pro.billingLabel}, {PLANS.pro.limitLabel}), and{" "}
              <strong>{PLANS.visionary.name}</strong> ({PLANS.visionary.priceLabel} {PLANS.visionary.billingLabel}, {PLANS.visionary.limitLabel}).
              You are responsible for maintaining the confidentiality of your account credentials.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              4. Manual UPI Payments, Approval &amp; Refunds
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Payment Method:</strong> Paid upgrades are one-time
                lifetime purchases made via UPI to{" "}
                <code className="px-1.5 py-0.5 bg-[#EAEAE7] rounded-[2px] text-[12px]">
                  {UPI_ID}
                </code>
                . There are no recurring charges or auto-renewals.
              </li>
              <li>
                <strong>Verification &amp; Activation:</strong> After paying,
                upload your payment screenshot (and optional UTR/reference ID) on
                the Pricing or Billing page. Admin review typically completes
                within <strong>{APPROVAL_WINDOW}</strong>, after which your
                lifetime plan activates immediately.
              </li>
              <li>
                <strong>Rejected Proofs:</strong> If a screenshot is unclear,
                incomplete, or does not match a received payment, the request
                will be marked rejected. You may submit a clear proof again or
                contact{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="text-[#111111] underline underline-offset-2"
                >
                  {SUPPORT_EMAIL}
                </a>
                .
              </li>
              <li>
                <strong>Cancellation &amp; Refunds:</strong> Because paid plans
                are one-time lifetime purchases with no auto-renewal, there is
                no recurring subscription to cancel. If you were charged in error
                or your upgrade was not activated, email{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="text-[#111111] underline underline-offset-2"
                >
                  {SUPPORT_EMAIL}
                </a>{" "}
                within 7 days with your UTR for a full refund.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              5. Intellectual Property
            </h2>
            <p>
              You retain ownership of the startup ideas you submit to
              IdeaProbe. We do not claim ownership over your concepts or
              generated validation reports.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              6. Contact
            </h2>
            <p>
              Questions about these Terms or your account can be sent to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-[#111111] underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>
              . See also our{" "}
              <Link
                href="/privacy"
                className="text-[#111111] underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
