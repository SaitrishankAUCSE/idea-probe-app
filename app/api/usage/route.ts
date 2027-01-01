import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { getUserProfile, updateUserProfile, isVipEmail, getLifetimeValidationCount } from "@/lib/firestore";

export async function GET(req: NextRequest) {
  try {
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const decoded = await adminAuth.verifySessionCookie(session, true);
    const userId = decoded.uid;
    const userEmail = (decoded.email || "").toLowerCase();
    const isVip = isVipEmail(userEmail);

    // VIP fast path — always return visionary with real today's count
    if (isVip) {
      const profile = await getUserProfile(userId);
      if (!profile || profile.plan !== "visionary") {
        await updateUserProfile(userId, {
          email: userEmail,
          plan: "visionary",
          displayName: decoded.name || "VIP User",
        });
      }
      const today = new Date().toISOString().split("T")[0];
      const isNewDay = profile?.lastValidationDate !== today;
      const currentUsage = isNewDay ? 0 : (profile?.validationsToday || 0);
      return NextResponse.json({
        plan: "visionary",
        used: currentUsage,
        limit: "Unlimited",
        period: "unlimited",
        remaining: null,
      });
    }

    // Non-VIP path
    const profile = await getUserProfile(userId);

    if (!profile) {
      // Auto-provision free profile for new users
      await updateUserProfile(userId, {
        email: userEmail,
        plan: "free",
        displayName: decoded.name || "User",
        validationsToday: 0,
        lastValidationDate: "",
        totalValidations: 0,
      });
      return NextResponse.json({
        plan: "free",
        used: 0,
        limit: 3,
        period: "lifetime",
        remaining: 3,
      });
    }

    const effectivePlan = profile.plan || "free";
    const isUnlimited = effectivePlan === "elite" || effectivePlan === "visionary";

    if (isUnlimited) {
      const today = new Date().toISOString().split("T")[0];
      const isNewDay = profile.lastValidationDate !== today;
      return NextResponse.json({
        plan: effectivePlan,
        used: isNewDay ? 0 : (profile.validationsToday || 0),
        limit: "Unlimited",
        period: "unlimited",
        remaining: null,
      });
    }

    if (effectivePlan === "pro") {
      const today = new Date().toISOString().split("T")[0];
      const isNewDay = profile.lastValidationDate !== today;
      const used = isNewDay ? 0 : (profile.validationsToday || 0);
      return NextResponse.json({
        plan: "pro",
        used,
        limit: 10,
        period: "day",
        remaining: Math.max(0, 10 - used),
      });
    }

    // Free: 3 validations total for lifetime, never resets daily
    const used = await getLifetimeValidationCount(userId, profile);
    return NextResponse.json({
      plan: "free",
      used,
      limit: 3,
      period: "lifetime",
      remaining: Math.max(0, 3 - used),
    });
  } catch (error) {
    console.error("Usage API error:", error);
    return NextResponse.json({ error: "Failed to fetch usage" }, { status: 500 });
  }
}
