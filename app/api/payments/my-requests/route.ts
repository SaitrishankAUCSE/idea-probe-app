import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = await adminAuth.verifySessionCookie(session, true);
    const userId = decoded.uid;

    const snapshot = await adminDb
      .collection("paymentRequests")
      .where("userId", "==", userId)
      .get();

    const requests = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          plan: data.plan,
          annual: data.annual,
          amount: data.amount,
          currency: data.currency || "INR",
          utr: data.utr || "",
          status: data.status,
          createdAt: data.createdAt,
          reviewedAt: data.reviewedAt || null,
        };
      })
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Fetch user payment requests error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payment requests" },
      { status: 500 }
    );
  }
}
