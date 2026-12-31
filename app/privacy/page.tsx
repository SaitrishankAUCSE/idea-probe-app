import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for IdeaProbe.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-sm text-foreground-tertiary mb-10">
          Last updated: December 2026
        </p>

        <div className="space-y-8 text-foreground-secondary leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you create an account, we collect your name, email address,
              and authentication metadata via Firebase Authentication. We also
              store the startup idea descriptions you submit and their generated
              validation reports in your account history.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              2. How We Use Your Information
            </h2>
            <p>
              We use your information to authenticate your session, enforce
              plan usage limits, generate AI-powered validation reports, and
              process subscription payments through Razorpay.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              3. Third-Party Services
            </h2>
            <p>
              IdeaProbe relies on trusted third-party infrastructure providers
              including Google Firebase (authentication and database), Google
              Gemini AI (idea analysis), and Razorpay (payment processing).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              4. Data Security
            </h2>
            <p>
              Access to your validation history and profile is restricted to
              your authenticated account using Firebase security rules and
              server-side session verification.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              5. Contact
            </h2>
            <p>
              For privacy or data deletion requests, contact{" "}
              <a
                href="mailto:support@ideaprobe.io"
                className="text-primary hover:underline"
              >
                support@ideaprobe.io
              </a>
              . See also our{" "}
              <Link href="/terms" className="text-primary hover:underline">
                Terms of Service
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
