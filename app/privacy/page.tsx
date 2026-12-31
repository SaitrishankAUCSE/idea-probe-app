import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL, UPI_ID } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Privacy Policy — IdeaProbe",
  description: "Privacy Policy for IdeaProbe.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-24 pb-16 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-10">
        <p className="text-[11px] font-mono uppercase tracking-wider text-[#767E85] mb-2">
          Legal · Effective 31/12/2026
        </p>
        <h1 className="text-3xl font-normal tracking-[-0.02em] mb-8">
          Privacy Policy
        </h1>

        <div className="space-y-7 text-[14px] text-[#383B3E] leading-relaxed">
          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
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
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              2. Manual UPI Payment Proof Data
            </h2>
            <p>
              Payments are completed directly in your UPI app to{" "}
              <code className="px-1.5 py-0.5 bg-[#EAEAE7] rounded-[2px] text-[12px]">
                {UPI_ID}
              </code>
              . We never collect or store bank account numbers, UPI PINs, or
              card details. When you submit a payment proof for manual admin
              verification, we store your account email, selected plan, amount,
              optional UTR/reference number, and uploaded screenshot image solely
              to verify and activate your plan.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              3. Third-Party Services
            </h2>
            <p>
              IdeaProbe relies on Google Firebase (authentication and database)
              and Google Gemini AI (startup idea analysis).
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              4. Data Security &amp; Account Deletion
            </h2>
            <p>
              Access to your validation history and profile is restricted to
              your authenticated account using Firebase security rules and
              server-side session verification. You can delete your account and
              associated data anytime from your{" "}
              <Link
                href="/settings"
                className="text-[#111111] underline underline-offset-2"
              >
                Account Settings
              </Link>{" "}
              page or by emailing{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-[#111111] underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-semibold text-[#111111] mb-2">
              5. Contact
            </h2>
            <p>
              For privacy or data requests, contact{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-[#111111] underline underline-offset-2"
              >
                {SUPPORT_EMAIL}
              </a>
              . See also our{" "}
              <Link
                href="/terms"
                className="text-[#111111] underline underline-offset-2"
              >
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
