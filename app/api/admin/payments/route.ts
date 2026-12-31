import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { isVipEmail } from "@/lib/firestore";

export async function GET(req: NextRequest) {
  try {
    const session = req.cookies.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = await adminAuth.verifySessionCookie(session, true);
    const email = (decoded.email || "").toLowerCase();

    if (!isVipEmail(email)) {
      return NextResponse.json({ error: "Forbidden — Admin access only" }, { status: 403 });
    }

    const snapshot = await adminDb
      .collection("paymentRequests")
      .orderBy("createdAt", "desc")
      .get();

    const requests = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Admin fetch payments error:", error);
    return NextResponse.json(
      { error: "Failed to load payment requests" },
      { status: 500 }
    );
  }
}
