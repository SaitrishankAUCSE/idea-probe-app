export type PlanId = "free" | "pro" | "visionary";

export const OWNER_ADMIN_EMAIL = "saitrishankb9@gmail.com";
export const SUPPORT_EMAIL = "saitrishankb9@gmail.com";
export const UPI_ID = "trishank@superyes";
export const APPROVAL_WINDOW = "2–4 hours";
export const PAYMENT_METHOD_LABEL = "Manual UPI (trishank@superyes)";

export function isOwnerAdminEmail(email: string | undefined | null): boolean {
  return String(email ?? "").trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  priceInr: number;
  priceLabel: string;
  billingLabel: string;
  /** Numeric cap for the plan. Free is a lifetime cap; Pro is a daily cap. */
  validationLimit: number | null;
  limitPeriod: "lifetime" | "day" | "unlimited";
  limitLabel: string;
  description: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    priceInr: 0,
    priceLabel: "₹0",
    billingLabel: "lifetime",
    validationLimit: 3,
    limitPeriod: "lifetime",
    limitLabel: "3 validations total (lifetime)",
    description: "Test the platform and validate early concepts.",
    features: [
      "3 validations total — lifetime",
      "Competitor & market scan",
      "Risk score & mitigation checklist",
      "Saved report history",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceInr: 499,
    priceLabel: "₹499",
    billingLabel: "one-time · lifetime",
    validationLimit: 10,
    limitPeriod: "day",
    limitLabel: "10 validations / day",
    description: "For founders validating multiple ideas and iterating fast.",
    features: [
      "10 validations per day",
      "Full PDF report export",
      "Full CSV data export",
      "Priority analysis queue",
      "Lifetime access — no recurring fees",
    ],
    popular: true,
  },
  visionary: {
    id: "visionary",
    name: "Visionary",
    priceInr: 1999,
    priceLabel: "₹1,999",
    billingLabel: "one-time · lifetime",
    validationLimit: null,
    limitPeriod: "unlimited",
    limitLabel: "Unlimited validations for lifetime",
    description: "Unlimited lifetime access with deep-dive SWOT & pivot strategy.",
    features: [
      "Unlimited validations for lifetime",
      "Deep-dive SWOT Analysis",
      "Actionable Pivot Suggestions",
      "Full PDF & CSV export",
      "Priority email support",
      "Lifetime access — no recurring fees",
    ],
  },
};

export const PLAN_LIST: PlanConfig[] = [PLANS.free, PLANS.pro, PLANS.visionary];

export function normalizePlanId(plan: string | undefined | null): PlanId {
  const p = String(plan ?? "free").toLowerCase();
  if (p === "visionary" || p === "elite") return "visionary";
  if (p === "pro") return "pro";
  return "free";
}

export function getPlanConfig(plan: string | undefined | null): PlanConfig {
  return PLANS[normalizePlanId(plan)];
}

export function getValidationLimit(plan: string | undefined | null): number | null {
  return getPlanConfig(plan).validationLimit;
}
