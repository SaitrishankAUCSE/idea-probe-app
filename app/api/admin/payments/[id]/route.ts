import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { isVipEmail } from "@/lib/firestore";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = await adminAuth.verifySessionCookie(session, true);
    const adminEmail = (decoded.email || "").toLowerCase();

    if (!isVipEmail(adminEmail)) {
      return NextResponse.json({ error: "Forbidden — Admin access only" }, { status: 403 });
    }

    const body = await req.json();
    const action = body.action as string;

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { error: "Invalid action. Use 'approve' or 'reject'." },
        { status: 400 }
      );
    }

    const reqRef = adminDb.collection("paymentRequests").doc(id);
    const reqSnap = await reqRef.get();

    if (!reqSnap.exists) {
      return NextResponse.json({ error: "Payment request not found" }, { status: 404 });
    }

    const reqData = reqSnap.data()!;
    const newStatus = action === "approve" ? "approved" : "rejected";
    const nowIso = new Date().toISOString();

    await reqRef.update({
      status: newStatus,
      reviewedAt: nowIso,
      reviewedBy: adminEmail,
    });

    if (action === "approve") {
      const { FieldValue } = await import("firebase-admin/firestore");
      const validPlans = ["pro", "elite", "visionary"];
      const targetPlan = validPlans.includes(reqData.plan) ? reqData.plan : "pro";

      await adminDb
        .collection("users")
        .doc(reqData.userId)
        .set(
          {
            plan: targetPlan,
            lastPaymentId: reqData.utr || id,
            lastPaymentMethod: "upi",
            upgradedAt: nowIso,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
    }

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error) {
    console.error("Admin review payment error:", error);
    return NextResponse.json(
      { error: "Failed to update payment request" },
      { status: 500 }
    );
  }
}
