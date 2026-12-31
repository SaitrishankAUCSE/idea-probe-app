import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

const VALID_PLANS = ["pro", "visionary"] as const;
type PaidPlan = (typeof VALID_PLANS)[number];

function getPlanAmount(plan: PaidPlan, annual: boolean): number {
  if (plan === "visionary") {
    return annual ? 19999 : 24999;
  }
  return annual ? 750 * 12 : 900;
}

export async function POST(req: NextRequest) {
  try {
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    const decoded = await adminAuth.verifySessionCookie(session, true);
    const userId = decoded.uid;
    const userEmail = (decoded.email || "").toLowerCase();
    const userName = decoded.name || userEmail.split("@")[0] || "User";

    const body = await req.json();
    const plan = body.plan as string;
    const annual = body.annual === true;
    const utr = typeof body.utr === "string" ? body.utr.trim().slice(0, 64) : "";
    const screenshot = typeof body.screenshot === "string" ? body.screenshot : "";

    if (!VALID_PLANS.includes(plan as PaidPlan)) {
      return NextResponse.json({ error: "Invalid plan selected." }, { status: 400 });
    }

    if (!screenshot || !screenshot.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a valid payment screenshot image." },
        { status: 400 }
      );
    }

    if (screenshot.length > 900_000) {
      return NextResponse.json(
        { error: "Screenshot is too large. Please upload a smaller image." },
        { status: 400 }
      );
    }

    const amount = getPlanAmount(plan as PaidPlan, annual);

    const docRef = await adminDb.collection("paymentRequests").add({
      userId,
      userEmail,
      userName,
      plan,
      annual,
      amount,
      currency: "INR",
      upiId: "trishank@superyes",
      utr,
      screenshot,
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      requestId: docRef.id,
      status: "pending",
    });
  } catch (error) {
    console.error("Payment submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit payment proof. Please try again." },
      { status: 500 }
    );
  }
}
