"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import { PLANS, SUPPORT_EMAIL, normalizePlanId } from "@/lib/plans";
import { auth } from "@/lib/firebase";
import { deleteUser, sendPasswordResetEmail } from "firebase/auth";
import {
  User,
  KeyRound,
  Trash2,
  Mail,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

function SettingsContent() {
  const { user, signOut } = useAuth();
  const [planName, setPlanName] = useState("Free");
  const [resetSending, setResetSending] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const isEmailProvider = user?.providerData?.some((p) => p.providerId === "password");

  useEffect(() => {
    if (!user) return;
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.plan) {
          setPlanName(PLANS[normalizePlanId(d.plan)].name);
        }
      })
      .catch(() => {});
  }, [user]);

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setResetSending(true);
    setResetError("");
    setResetSent(false);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetSent(true);
    } catch {
      setResetError("Failed to send password reset email. Please try again.");
    } finally {
      setResetSending(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!auth.currentUser || deleteText !== "DELETE") return;
    setDeleting(true);
    try {
      await deleteUser(auth.currentUser);
      await signOut();
    } catch {
      alert("For security, please sign out and sign back in before deleting your account.");
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EAEAE7] text-[#111111] pt-20 pb-16 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-end justify-between gap-4 pb-5 border-b border-black/[0.08]">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#767E85] mb-1">
              Account
            </p>
            <h1 className="text-[32px] font-normal tracking-[-0.03em]">
              Profile &amp; <span className="text-[#767E85]">settings</span>
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="px-4 h-9 rounded-[2px] border border-black/[0.12] bg-white hover:border-black/30 text-[12px] font-medium inline-flex items-center"
          >
            Dashboard
          </Link>
        </div>

        {/* Profile Info */}
        <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <User className="w-4 h-4" />
            Profile Details
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-sm pt-2">
            <div>
              <p className="text-[11px] font-mono uppercase text-[#767E85]">Name</p>
              <p className="font-medium mt-0.5">{user?.displayName || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#767E85]">Email</p>
              <p className="font-medium mt-0.5 break-all">{user?.email || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#767E85]">Current Plan</p>
              <p className="font-medium mt-0.5">
                {planName}{" "}
                <Link href="/billing" className="text-xs underline ml-1 text-[#686C70] hover:text-[#111111]">
                  Manage
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Password */}
        <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <KeyRound className="w-4 h-4" />
            Password &amp; Security
          </div>
          {isEmailProvider ? (
            <>
              <p className="text-sm text-[#686C70]">
                Send a password reset link to <strong>{user?.email}</strong> to update your password.
              </p>
              {resetSent && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#206B53] bg-[#206B53]/10 px-3 py-2 rounded-[2px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Password reset email sent. Check your inbox.
                </div>
              )}
              {resetError && (
                <div className="text-xs text-[#9E3330] bg-[#9E3330]/10 px-3 py-2 rounded-[2px]">
                  {resetError}
                </div>
              )}
              <div>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={resetSending}
                  className="px-4 h-9 rounded-[2px] bg-[#080808] hover:bg-[#1D1D1D] text-white text-[12px] font-medium inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {resetSending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Send Password Reset Email
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#686C70]">
              You signed in with Google. Manage your password directly in your Google Account settings.
            </p>
          )}
        </div>

        {/* Support */}
        <div className="bg-white border border-black/[0.08] rounded-[4px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm">
            <Mail className="w-4 h-4 text-[#686C70]" />
            <span>
              Need help with your account or payment? Email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium underline">
                {SUPPORT_EMAIL}
              </a>
            </span>
          </div>
          <Link
            href="/terms"
            className="text-xs text-[#686C70] hover:text-[#111111] underline"
          >
            Terms &amp; Refunds
          </Link>
        </div>

        {/* Danger Zone */}
        <div className="bg-white border border-[#9E3330]/25 rounded-[4px] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#9E3330]">
            <Trash2 className="w-4 h-4" />
            Delete Account
          </div>
          <p className="text-sm text-[#686C70]">
            Deleting your account permanently removes your Firebase login access and profile. Saved reports and payment records cannot be recovered once deleted.
          </p>
          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 h-9 rounded-[2px] border border-[#9E3330]/40 text-[#9E3330] hover:bg-[#9E3330]/5 text-[12px] font-medium cursor-pointer"
            >
              Delete Account
            </button>
          ) : (
            <div className="p-4 rounded-[4px] bg-[#9E3330]/[0.05] border border-[#9E3330]/20 space-y-3">
              <div className="flex items-start gap-2 text-xs text-[#9E3330]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Type <strong>DELETE</strong> below to confirm permanent account deletion.
                </span>
              </div>
              <input
                type="text"
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                placeholder="Type DELETE"
                className="w-full sm:w-56 px-3 h-9 rounded-[2px] bg-white border border-black/[0.15] text-sm"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deleteText !== "DELETE" || deleting}
                  onClick={handleDeleteAccount}
                  className="px-4 h-9 rounded-[2px] bg-[#9E3330] text-white text-xs font-medium disabled:opacity-40 cursor-pointer"
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteText("");
                  }}
                  className="px-4 h-9 rounded-[2px] border border-black/[0.12] bg-white text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  );
}
