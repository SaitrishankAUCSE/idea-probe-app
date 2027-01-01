import { adminDb } from "./firebase-admin";
import type { UserProfile, ValidationResult, ValidationDoc } from "@/types";
import { normalizeValidationDoc, normalizeValidationResult } from "./normalize-validation";
import { isOwnerAdminEmail } from "./plans";

/** Only the single owner/admin account gets automatic Visionary + Admin access */
export function isVipEmail(email: string): boolean {
  return isOwnerAdminEmail(email);
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const docRef = adminDb.collection("users").doc(userId);
  const docSnap = await docRef.get();
  
  if (docSnap.exists) {
    return docSnap.data() as UserProfile;
  }
  return null;
}

export async function updateUserProfile(
  userId: string,
  data: Partial<UserProfile>
): Promise<void> {
  const docRef = adminDb.collection("users").doc(userId);
  // We use FieldValue.serverTimestamp() from firebase-admin, or just let it update without it for simplicity
  // since this is just a counter update usually
  const { FieldValue } = await import("firebase-admin/firestore");
  
  await docRef.set({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

/* --- Validations --- */

export async function saveValidation(
  userId: string,
  ideaText: string,
  result: ValidationResult
): Promise<string> {
  const validationsRef = adminDb.collection("users").doc(userId).collection("validations");
  const safeResult = normalizeValidationResult(result);

  const docRef = await validationsRef.add({
    userId,
    ideaText,
    result: safeResult,
    createdAt: new Date().toISOString(), // Use ISO string for easier sorting in client
    status: "completed",
  });
  
  return docRef.id;
}

export async function getValidations(userId: string): Promise<ValidationDoc[]> {
  const validationsRef = adminDb.collection("users").doc(userId).collection("validations");
  const querySnapshot = await validationsRef.orderBy("createdAt", "desc").get();
  
  const validations: ValidationDoc[] = [];
  
  querySnapshot.forEach((doc) => {
    validations.push(
      normalizeValidationDoc({
        id: doc.id,
        ...doc.data(),
      })
    );
  });
  
  return validations;
}

export async function getValidation(
  userId: string,
  validationId: string
): Promise<ValidationDoc | null> {
  const docRef = adminDb.collection("users").doc(userId).collection("validations").doc(validationId);
  const docSnap = await docRef.get();
  
  if (docSnap.exists) {
    return normalizeValidationDoc({
      id: docSnap.id,
      ...docSnap.data(),
    });
  }
  return null;
}

/* --- Usage Tracking --- */

/**
 * Lifetime validations used. The saved total is the source of truth, but
 * older profiles may not have it, so also count saved reports and take the
 * higher number. This stops a free user getting a fresh 3 every day.
 */
export async function getLifetimeValidationCount(
  userId: string,
  profile?: UserProfile | null
): Promise<number> {
  const savedTotal = profile?.totalValidations || 0;
  try {
    const snap = await adminDb
      .collection("users")
      .doc(userId)
      .collection("validations")
      .count()
      .get();
    return Math.max(savedTotal, snap.data().count || 0);
  } catch {
    return savedTotal;
  }
}

export async function incrementUsage(userId: string): Promise<{
  usedToday: number;
  totalValidations: number;
}> {
  const profile = await getUserProfile(userId);
  const today = new Date().toISOString().split("T")[0];
  const isNewDay = profile?.lastValidationDate !== today;
  const usedToday = isNewDay ? 1 : (profile?.validationsToday || 0) + 1;
  // Called after the report is saved, so the report count already includes it.
  const countedTotal = await getLifetimeValidationCount(userId, profile);
  const totalValidations = Math.max(countedTotal, (profile?.totalValidations || 0) + 1);

  await updateUserProfile(userId, {
    validationsToday: usedToday,
    lastValidationDate: today,
    totalValidations,
  });

  return { usedToday, totalValidations };
}

export async function canValidate(userId: string, email: string = ""): Promise<boolean> {
  // VIP emails always get unlimited — check BEFORE profile lookup
  if (isVipEmail(email)) return true;

  const profile = await getUserProfile(userId);
  if (!profile) return true; // Let them through, incrementUsage will auto-provision their profile

  // Elite/Visionary users get unlimited for lifetime
  if (profile.plan === "elite" || profile.plan === "visionary") return true;

  // Pro users get 10 per day
  if (profile.plan === "pro") {
    const today = new Date().toISOString().split("T")[0];
    const isNewDay = profile.lastValidationDate !== today;
    const currentUsage = isNewDay ? 0 : (profile.validationsToday || 0);
    return currentUsage < 10;
  }

  // Free users get 3 validations total for lifetime — no daily reset
  const lifetimeUsed = await getLifetimeValidationCount(userId, profile);
  return lifetimeUsed < 3;
}
