"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { IdeaProbeLogo } from "@/components/IdeaProbeLogo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, profileVerified, signInWithGoogle, signInWithEmail, signOut } = useAuth();

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Only process the expired session error once and clear it from the URL
    if (searchParams.get("session") === "expired") {
      const url = new URL(window.location.href);
      url.searchParams.delete("session");
      window.history.replaceState({}, document.title, url.toString());
      
      if (user) signOut();
      setTimeout(() => setError("Your session expired. Please sign in again."), 0);
    } else if (searchParams.get("registered") === "true") {
      const url = new URL(window.location.href);
      url.searchParams.delete("registered");
      window.history.replaceState({}, document.title, url.toString());
      
      setTimeout(() => setSuccessMsg("Account created successfully! Please check your inbox for a verification email, then log in."), 0);
    } else if (user && profileVerified && !loading && !isSubmitting) {
      window.location.href = "/dashboard";
    }
  }, [user, loading, profileVerified, router, searchParams, signOut, isSubmitting]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsSubmitting(true);

    try {
      await signInWithEmail(email, password);
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      if (msg.includes("account-not-found") || msg.includes("user-not-found")) {
        setError("No account found with this email. Please sign up first.");
      } else if (msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        setError("Incorrect email or password.");
      } else if (msg.includes("too-many-requests")) {
        setError("Too many failed attempts. Try again later.");
      } else {
        setError(msg || "Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccessMsg("");
    setIsSubmitting(true);
    try {
      await signInWithGoogle(false);
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("popup-closed-by-user")) return;
      if (msg.includes("account-not-found")) {
        setError("No account found. Please sign up for free first.");
        return;
      }
      setError(msg || "Google sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Already authenticated and verified — show spinner while redirect happens
  if (user && profileVerified) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-[380px]">
        <div className="text-center mb-7">
          <Link href="/" className="inline-flex items-center gap-1.5 mb-4 text-xl tracking-[-0.025em]">
            <IdeaProbeLogo className="w-5 h-5 shrink-0" />
            <span>
              <span className="font-normal text-[#141414]">Idea</span>
              <span className="font-light text-[#383B3E]">Probe</span>
            </span>
          </Link>
          <h1 className="text-[28px] font-normal tracking-[-0.03em] text-[#111111]">Welcome back</h1>
          <p className="text-[#686C70] text-[13px] mt-1">
            Sign in to open your validation dashboard
          </p>
        </div>

        <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 sm:p-7">
          <button
            onClick={handleGoogleLogin}
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-[2px] bg-[#EAEAE7]/60 border border-black/[0.1] hover:border-black/25 text-[#111111] text-[12px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-sm text-foreground-tertiary">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground-secondary mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-tertiary" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-[2px] bg-[#EAEAE7]/50 border border-black/[0.1] text-[#111111] placeholder:text-[#6E7276] text-[13px] focus:outline-none focus:border-black/30 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-foreground-secondary">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-primary hover:text-primary-light font-medium transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-tertiary" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-12 py-2.5 rounded-[2px] bg-[#EAEAE7]/50 border border-black/[0.1] text-[#111111] placeholder:text-[#6E7276] text-[13px] focus:outline-none focus:border-black/30 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-tertiary hover:text-foreground-secondary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="text-sm text-danger bg-danger/10 px-4 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            {/* Success */}
            {successMsg && (
              <div className="text-sm text-success bg-success/10 px-4 py-2.5 rounded-lg border border-success/20">
                {successMsg}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-[2px] bg-[#080808] hover:bg-[#1d1d1d] text-white text-[12px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        {/* Signup link */}
        <p className="text-center text-sm text-foreground-secondary mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-primary hover:text-primary-light font-medium transition-colors">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] flex items-center justify-center"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
