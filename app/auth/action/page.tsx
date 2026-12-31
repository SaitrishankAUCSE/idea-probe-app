"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { IdeaProbeLogo } from "@/components/IdeaProbeLogo";
import { CheckCircle2, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";

function AuthActionContent() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const oobCode = searchParams.get("oobCode") || "";

  const [status, setStatus] = useState<"loading" | "ready" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!oobCode || !mode) {
      setStatus("error");
      setMessage("Invalid or expired action link. Please request a new one.");
      return;
    }

    if (mode === "verifyEmail") {
      applyActionCode(auth, oobCode)
        .then(() => {
          setStatus("success");
          setMessage("Your email address has been verified. You can now sign in.");
        })
        .catch(() => {
          setStatus("error");
          setMessage("This verification link is invalid or has already been used.");
        });
    } else if (mode === "resetPassword") {
      verifyPasswordResetCode(auth, oobCode)
        .then((email) => {
          setResetEmail(email);
          setStatus("ready");
        })
        .catch(() => {
          setStatus("error");
          setMessage("This password reset link is invalid or has expired.");
        });
    } else {
      setStatus("error");
      setMessage("Unsupported action type.");
    }
  }, [mode, oobCode]);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setStatus("success");
      setMessage("Your password has been updated. You can now sign in.");
    } catch {
      setStatus("error");
      setMessage("Could not reset password. Please request a new link.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] flex items-center justify-center px-4 pt-20 pb-12">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-7">
          <Link href="/" className="inline-flex items-center gap-1.5 mb-4 text-xl tracking-[-0.025em]">
            <IdeaProbeLogo className="w-5 h-5 shrink-0" />
            <span>
              <span className="font-normal text-[#141414]">Idea</span>
              <span className="font-light text-[#383B3E]">Probe</span>
            </span>
          </Link>
          <h1 className="text-[28px] font-normal tracking-[-0.03em]">
            {mode === "resetPassword" ? "Reset password" : "Email verification"}
          </h1>
        </div>

        <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-7 text-center">
          {status === "loading" && (
            <div className="py-6 flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#686C70]" />
              <p className="text-[13px] text-[#686C70]">Verifying your request...</p>
            </div>
          )}

          {status === "success" && (
            <div className="py-4 space-y-4">
              <div className="w-11 h-11 rounded-full bg-[#E6F6F0] text-[#206B53] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-[13px] text-[#111111] leading-relaxed">{message}</p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center w-full py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium transition-colors"
              >
                Continue to Sign in
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="py-4 space-y-4">
              <div className="w-11 h-11 rounded-full bg-[#9E3330]/10 text-[#9E3330] flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-[13px] text-[#686C70] leading-relaxed">{message}</p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center w-full py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium transition-colors"
              >
                Back to Sign in
              </Link>
            </div>
          )}

          {status === "ready" && mode === "resetPassword" && (
            <form onSubmit={handleResetSubmit} className="space-y-4 text-left">
              <p className="text-[12px] text-[#686C70]">
                Choose a new password for <strong className="text-[#111111]">{resetEmail}</strong>.
              </p>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min. 6 chars)"
                  className="w-full px-3.5 pr-10 py-2.5 rounded-[2px] bg-[#EAEAE7]/50 border border-black/[0.1] text-[#111111] text-[13px] focus:outline-none focus:border-black/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#686C70]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {message && <p className="text-[12px] text-[#9E3330]">{message}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthActionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#EAEAE7] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#686C70]" />
        </div>
      }
    >
      <AuthActionContent />
    </Suspense>
  );
}
