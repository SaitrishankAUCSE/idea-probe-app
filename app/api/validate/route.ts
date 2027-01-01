import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { validateIdea } from "@/lib/gemini";
import { saveValidation, canValidate, incrementUsage, getUserProfile, isVipEmail, updateUserProfile } from "@/lib/firestore";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate the request
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized - No Session" }, { status: 401 });
    }
    const decodedToken = await adminAuth.verifySessionCookie(session, true);
    const userId = decodedToken.uid;
    const userEmail = (decodedToken.email || "").toLowerCase();
    const isVip = isVipEmail(userEmail);

    // 2. Parse request body
    const { idea } = await req.json();
    if (!idea || typeof idea !== "string") {
      return NextResponse.json({ error: "Invalid idea description" }, { status: 400 });
    }

    // 3. Check usage limits — VIP users always pass
    if (!isVip) {
      const isAllowed = await canValidate(userId, userEmail);
      if (!isAllowed) {
        return NextResponse.json({ error: "Usage limit exceeded" }, { status: 403 });
      }
    }

    // 4. Determine effective plan
    let effectivePlan: "free" | "pro" | "elite" | "visionary" = "free";
    if (isVip) {
      effectivePlan = "visionary";
      // Auto-provision VIP profile if needed
      const profile = await getUserProfile(userId);
      if (!profile || profile.plan !== "visionary") {
        await updateUserProfile(userId, {
          email: userEmail,
          plan: "visionary",
          displayName: decodedToken.name || "VIP User",
        });
      }
    } else {
      const profile = await getUserProfile(userId);
      effectivePlan = (profile?.plan || "free") as typeof effectivePlan;
    }

    // 5. Call Gemini AI
    const result = await validateIdea(idea, effectivePlan);

    // 6. Save the result to Firestore
    const validationId = await saveValidation(userId, idea, result);

    // 7. Increment user's usage counter for accurate reporting
    const usage = await incrementUsage(userId);

    // 8. Return success response with ID so client can redirect.
    // Free users see an upgrade popup after every completed validation.
    const planName: string = effectivePlan;
    const isFree = planName === "free";
    return NextResponse.json({
      success: true,
      validationId,
      plan: effectivePlan,
      used: isFree ? usage.totalValidations : usage.usedToday,
      limit: isFree ? 3 : planName === "pro" ? 10 : "Unlimited",
      period: isFree ? "lifetime" : planName === "pro" ? "day" : "unlimited",
      remaining: isFree ? Math.max(0, 3 - usage.totalValidations) : null,
      showUpgradePopup: isFree,
    });
    
  } catch (error: unknown) {
    console.error("Validation error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    // Detect overload/rate-limit errors and give a friendly message
    const isOverloaded = errorMessage.includes("503") || errorMessage.includes("UNAVAILABLE") || errorMessage.includes("high demand") || errorMessage.includes("overloaded");
    const isRateLimit = errorMessage.includes("429") || errorMessage.includes("RATE") || errorMessage.includes("quota");
    
    if (isOverloaded) {
      return NextResponse.json(
        { error: "Our AI engine is experiencing high demand right now. Please wait 30 seconds and try again — your idea is worth the wait!" },
        { status: 503 }
      );
    }
    
    if (isRateLimit) {
      return NextResponse.json(
        { error: "We've hit our API rate limit. Please try again in a minute." },
        { status: 429 }
      );
    }

    if (errorMessage.includes("Missing Gemini API key") || errorMessage.includes("API key not valid")) {
      return NextResponse.json(
        { error: "Your Gemini API Key is invalid or expired. Please update it in your environment variables." },
        { status: 500 }
      );
    }
    
    if (errorMessage.includes("JSON_PARSE_FAILED") || errorMessage.includes("REPORT_QUALITY_FAILED") || errorMessage.includes("REPORT_GENERATION_FAILED") || errorMessage.includes("Empty response")) {
      return NextResponse.json(
        { error: "Report generation failed. Your validation was not used. Please try again." },
        { status: 502 }
      );
    }
    
    return NextResponse.json(
      { error: "Report generation failed. Your validation was not used. Please try again." },
      { status: 500 }
    );
  }
}
