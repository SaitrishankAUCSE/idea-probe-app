import type { ValidationDoc, ValidationResult } from "@/types";

export type ThreatOrSeverity = "high" | "medium" | "low";

export function normalizeLevel(value: unknown): ThreatOrSeverity {
  const s = String(value ?? "").trim().toLowerCase();
  if (s === "high" || s === "critical" || s === "severe" || s === "extreme") {
    return "high";
  }
  if (s === "low" || s === "minor" || s === "minimal") {
    return "low";
  }
  return "medium";
}

export function sanitizeCompetitorUrl(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (
    lower.includes("example.com") ||
    lower.includes("placeholder") ||
    lower === "n/a" ||
    lower === "none" ||
    lower === "#"
  ) {
    return "";
  }
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (!parsed.hostname || !parsed.hostname.includes(".")) return "";
    if (parsed.hostname.toLowerCase().endsWith("example.com")) return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

export function toIsoDateString(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? new Date().toISOString() : value.toISOString();
  }
  if (typeof value === "object" && value !== null) {
    const rec = value as Record<string, unknown>;
    const sec = rec._seconds ?? rec.seconds;
    if (typeof sec === "number") {
      return new Date(sec * 1000).toISOString();
    }
    if (typeof rec.toDate === "function") {
      try {
        const d = (rec as { toDate: () => Date }).toDate();
        return d.toISOString();
      } catch {
        // ignore
      }
    }
  }
  return new Date().toISOString();
}

export function formatDateIN(value: unknown): string {
  const iso = toIsoDateString(value);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function clampScore(val: unknown, max: number, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(max, Math.round(n)));
}

function asString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : val == null ? fallback : String(val);
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
    .filter(Boolean);
}

function normalizeDifficulty(
  val: unknown
): "Low" | "Medium" | "Medium-High" | "High" | "Extreme" {
  const s = String(val ?? "").trim().toLowerCase();
  if (s === "low") return "Low";
  if (s === "medium-high" || s === "medium high") return "Medium-High";
  if (s === "high") return "High";
  if (s === "extreme") return "Extreme";
  return "Medium";
}

function normalizeMonetization(
  val: unknown
): "Weak" | "Moderate" | "Strong" | "Very Strong" {
  const s = String(val ?? "").trim().toLowerCase();
  if (s === "weak") return "Weak";
  if (s === "strong") return "Strong";
  if (s === "very strong") return "Very Strong";
  return "Moderate";
}

export function normalizeValidationResult(raw: unknown): ValidationResult {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;

  const marketSizeObj = r.marketSize && typeof r.marketSize === "object" ? r.marketSize : {};
  const competitionObj = r.competition && typeof r.competition === "object" ? r.competition : {};
  const riskObj = r.riskAssessment && typeof r.riskAssessment === "object" ? r.riskAssessment : {};
  const feasibilityObj = r.feasibility && typeof r.feasibility === "object" ? r.feasibility : {};
  const uniquenessObj = r.uniqueness && typeof r.uniqueness === "object" ? r.uniqueness : {};
  const scalabilityObj = r.scalability && typeof r.scalability === "object" ? r.scalability : {};
  const opportunitiesObj = r.opportunities && typeof r.opportunities === "object" ? r.opportunities : {};
  const archetypeObj = r.startupArchetype && typeof r.startupArchetype === "object" ? r.startupArchetype : null;

  const rawCompetitors = Array.isArray(competitionObj.competitors) ? competitionObj.competitors : [];
  const competitors = rawCompetitors
    .filter((c: unknown) => c && typeof c === "object")
    .map((c: Record<string, unknown>) => ({
      name: asString(c.name, "Unnamed Alternative"),
      url: sanitizeCompetitorUrl(c.url),
      description: asString(c.description, "No description provided."),
      threatLevel: normalizeLevel(c.threatLevel),
    }));

  const rawRisks = Array.isArray(riskObj.risks) ? riskObj.risks : [];
  const risks = rawRisks
    .filter((rk: unknown) => rk && typeof rk === "object")
    .map((rk: Record<string, unknown>) => ({
      name: asString(rk.name, "Execution Risk"),
      severity: normalizeLevel(rk.severity),
      description: asString(rk.description, "No description provided."),
      mitigation: asString(rk.mitigation, "Validate assumptions with early customer interviews."),
    }));

  const marketScore = clampScore(marketSizeObj.score, 10, 5);
  const compScore = clampScore(competitionObj.score, 10, 5);
  const riskScore = clampScore(riskObj.score, 10, 5);
  const feasScore = clampScore(feasibilityObj.score, 10, 5);
  const uniqScore = clampScore(uniquenessObj.score, 10, 5);
  const scalScore = clampScore(scalabilityObj.score, 10, 5);

  const computedOverall = Math.round(
    (marketScore * 0.25 +
      compScore * 0.15 +
      riskScore * 0.15 +
      feasScore * 0.2 +
      uniqScore * 0.1 +
      scalScore * 0.15) *
      10
  );

  const normalized: ValidationResult = {
    overallScore: clampScore(r.overallScore, 100, computedOverall),
    marketSize: {
      score: marketScore,
      analysis: asString(marketSizeObj.analysis, "Market size estimate was not provided for this report."),
    },
    competition: {
      score: compScore,
      competitors,
      analysis: asString(competitionObj.analysis, "Competitive landscape summary was not provided for this report."),
    },
    riskAssessment: {
      score: riskScore,
      biggestRisk: asString(riskObj.biggestRisk, "Primary risk was not specified."),
      risks,
      analysis: asString(riskObj.analysis, "Risk profile summary was not provided."),
    },
    feasibility: {
      score: feasScore,
      analysis: asString(feasibilityObj.analysis, "Feasibility analysis was not provided."),
    },
    uniqueness: {
      score: uniqScore,
      analysis: asString(uniquenessObj.analysis, "Uniqueness analysis was not provided."),
    },
    scalability: {
      score: scalScore,
      analysis: asString(scalabilityObj.analysis, "Scalability analysis was not provided."),
    },
    opportunities: {
      analysis: asString(opportunitiesObj.analysis, ""),
      list: asStringArray(opportunitiesObj.list),
    },
    startupArchetype: {
      type: asString(archetypeObj?.type, "Startup"),
      difficulty: normalizeDifficulty(archetypeObj?.difficulty),
      timeToMvp: asString(archetypeObj?.timeToMvp, "6-8 Weeks"),
      monetizationPotential: normalizeMonetization(archetypeObj?.monetizationPotential),
    },
    recommendation: asString(r.recommendation, "Review the dimension scores and validate core customer demand before building."),
    whyThisScore: asString(r.whyThisScore, ""),
    pivotSuggestions: asStringArray(r.pivotSuggestions),
    nextSteps: asStringArray(r.nextSteps),
  };

  if (r.swotAnalysis && typeof r.swotAnalysis === "object") {
    normalized.swotAnalysis = {
      strengths: asStringArray(r.swotAnalysis.strengths),
      weaknesses: asStringArray(r.swotAnalysis.weaknesses),
      opportunities: asStringArray(r.swotAnalysis.opportunities),
      threats: asStringArray(r.swotAnalysis.threats),
    };
  }

  return normalized;
}

export function validateReportQuality(result: ValidationResult): {
  valid: boolean;
  reason?: string;
} {
  const rec = (result.recommendation || "").trim();
  const marketAnalysis = (result.marketSize?.analysis || "").trim();
  const badPhrases = [
    "analysis summary unavailable",
    "was not provided",
    "not available",
  ];

  const recLower = rec.toLowerCase();
  const marketLower = marketAnalysis.toLowerCase();

  if (!rec || rec.length < 30 || badPhrases.some((p) => recLower.includes(p))) {
    return { valid: false, reason: "Missing or placeholder executive recommendation." };
  }

  if (
    !marketAnalysis ||
    marketAnalysis.length < 30 ||
    badPhrases.some((p) => marketLower.includes(p))
  ) {
    return { valid: false, reason: "Missing or placeholder market analysis." };
  }

  const competitorsCount = result.competition?.competitors?.length ?? 0;
  const risksCount = result.riskAssessment?.risks?.length ?? 0;
  const stepsCount = result.nextSteps?.length ?? 0;

  if (competitorsCount < 3) {
    return { valid: false, reason: `Insufficient competitors (${competitorsCount} < 3).` };
  }
  if (risksCount < 3) {
    return { valid: false, reason: `Insufficient risks (${risksCount} < 3).` };
  }
  if (stepsCount < 3) {
    return { valid: false, reason: `Insufficient action steps (${stepsCount} < 3).` };
  }

  const dimScores = [
    result.marketSize?.score,
    result.competition?.score,
    result.riskAssessment?.score,
    result.feasibility?.score,
    result.uniqueness?.score,
    result.scalability?.score,
  ].filter((s): s is number => typeof s === "number");

  const allSameScore = dimScores.length >= 5 && new Set(dimScores).size === 1;
  if (allSameScore && dimScores[0] === 5) {
    return { valid: false, reason: "All dimension scores defaulted to 5/10." };
  }

  return { valid: true };
}

export function normalizeValidationDoc(raw: unknown): ValidationDoc {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  return {
    id: asString(d.id, ""),
    userId: asString(d.userId, ""),
    ideaText: asString(d.ideaText, "Untitled startup idea"),
    result: normalizeValidationResult(d.result),
    createdAt: toIsoDateString(d.createdAt),
    status: d.status === "failed" ? "failed" : d.status === "pending" ? "pending" : "completed",
  };
}
