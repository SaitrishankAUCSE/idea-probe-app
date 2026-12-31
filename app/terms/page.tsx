import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for IdeaProbe.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Terms of Service</h1>
        <p className="text-sm text-foreground-tertiary mb-10">
          Last updated: December 2026
        </p>

        <div className="space-y-8 text-foreground-secondary leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using IdeaProbe, you agree to be bound by these
              Terms of Service. If you do not agree to these terms, please do not
              use the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              2. Service Description
            </h2>
            <p>
              IdeaProbe provides AI-assisted startup idea analysis, market
              research summaries, competitor scans, and risk assessments. All
              reports are for informational purposes only and do not constitute
              financial, legal, or investment advice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              3. Accounts and Usage Limits
            </h2>
            <p>
              You are responsible for maintaining the confidentiality of your
              account credentials and for all activities that occur under your
              account. Usage is subject to the daily or plan-based limits
              associated with your subscription tier.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              4. Payments and Subscriptions
            </h2>
            <p>
              Paid plans are processed securely via Razorpay. You may request
              cancellation at any time by contacting{" "}
              <a
                href="mailto:support@ideaprobe.io"
                className="text-primary hover:underline"
              >
                support@ideaprobe.io
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              5. Intellectual Property
            </h2>
            <p>
              You retain ownership of the startup ideas you submit to
              IdeaProbe. We do not claim ownership over your concepts or
              generated validation reports.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              6. Contact
            </h2>
            <p>
              Questions about these Terms can be sent to{" "}
              <a
                href="mailto:support@ideaprobe.io"
                className="text-primary hover:underline"
              >
                support@ideaprobe.io
              </a>
              . See also our{" "}
              <Link href="/privacy" className="text-primary hover:underline">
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
