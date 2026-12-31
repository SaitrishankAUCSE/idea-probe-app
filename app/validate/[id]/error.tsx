"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ArrowLeft, Mail } from "lucide-react";

export default function ReportError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Report page error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] flex items-center justify-center px-5 pt-20 pb-12">
      <div className="max-w-md w-full bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-8 text-center">
        <div className="w-11 h-11 rounded-[2px] bg-[#9E3330]/10 border border-[#9E3330]/20 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-5 h-5 text-[#9E3330]" />
        </div>
        <h1 className="text-xl font-semibold text-[#111111] mb-2">
          Could not render this report
        </h1>
        <p className="text-sm text-[#686C70] mb-6 leading-relaxed">
          An unexpected error occurred while displaying this validation report. Your saved data is safe.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </button>
          <Link
            href="/history"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[#111111] text-[12px] font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to History
          </Link>
        </div>

        <div className="mt-6 pt-5 border-t border-black/[0.08] text-xs text-[#686C70]">
          Need help?{" "}
          <a
            href="mailto:saitrishankb9@gmail.com"
            className="inline-flex items-center gap-1 text-[#111111] underline underline-offset-2"
          >
            <Mail className="w-3 h-3" />
            saitrishankb9@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
