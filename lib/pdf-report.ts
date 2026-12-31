import jsPDF from "jspdf";
import type { ValidationDoc } from "@/types";
import { formatDateIN } from "@/lib/normalize-validation";

export function generateReportPDF(validation: ValidationDoc): void {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const addHeading = (title: string) => {
    ensureSpace(12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(17, 17, 17);
    doc.text(title, margin, y);
    y += 2;
    doc.setDrawColor(210, 210, 206);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  const addBodyText = (text: string, fontSize = 10, color: [number, number, number] = [56, 59, 62]) => {
    const clean = String(text || "").trim();
    if (!clean) return;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(clean, contentWidth) as string[];
    const lineHeight = fontSize * 0.45;
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += 2;
  };

  const r = validation.result;
  const score = r.overallScore ?? 0;
  const verdict =
    score >= 70 ? "Strong Go" : score >= 45 ? "Pivot Recommended" : "High Risk · Rethink";

  // Top Header Bar
  doc.setFillColor(8, 8, 8);
  doc.rect(0, 0, pageWidth, 24, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("IdeaProbe — Startup Validation Report", margin, 11);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(200, 204, 208);
  doc.text(`Analyzed on ${formatDateIN(validation.createdAt)}`, margin, 18);

  y = 32;

  // Idea Title & Score Summary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(`Overall Score: ${score}/100  (${verdict})`, margin, y);
  y += 6;

  addBodyText(validation.ideaText, 10.5, [17, 17, 17]);
  y += 2;

  // Executive Summary
  addHeading("Executive Summary");
  addBodyText(r.recommendation);
  if (r.whyThisScore) {
    addBodyText(r.whyThisScore);
  }

  // Startup Archetype
  if (r.startupArchetype) {
    addHeading("Startup Profile");
    addBodyText(
      `Archetype: ${r.startupArchetype.type} | Difficulty: ${r.startupArchetype.difficulty} | Est. MVP: ${r.startupArchetype.timeToMvp} | Monetization: ${r.startupArchetype.monetizationPotential}`,
      9.5
    );
  }

  // Dimension Scores
  addHeading("Dimension Breakdown");
  const dimensions = [
    { label: "Market Size (Estimate)", data: r.marketSize },
    { label: "Competition", data: r.competition },
    { label: "Feasibility", data: r.feasibility },
    { label: "Uniqueness", data: r.uniqueness },
    { label: "Scalability", data: r.scalability },
  ];
  for (const dim of dimensions) {
    if (!dim.data) continue;
    ensureSpace(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(17, 17, 17);
    doc.text(`${dim.label}: ${dim.data.score}/10`, margin, y);
    y += 4.5;
    addBodyText(dim.data.analysis, 9.5);
  }

  if (r.riskAssessment) {
    ensureSpace(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(17, 17, 17);
    doc.text(`Risk Level: ${r.riskAssessment.score}/10`, margin, y);
    y += 4.5;
    addBodyText(`Primary Risk: ${r.riskAssessment.biggestRisk}`, 9.5);
  }

  // Competitors
  addHeading(`Competitors & Alternatives (${r.competition.competitors.length})`);
  if (r.competition.competitors.length === 0) {
    addBodyText("No competitors listed for this report.", 9.5);
  } else {
    for (const comp of r.competition.competitors) {
      ensureSpace(16);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(17, 17, 17);
      const urlLabel = comp.url ? comp.url : "General alternative (no direct link)";
      doc.text(`${comp.name} [${comp.threatLevel.toUpperCase()}]`, margin, y);
      y += 4;
      addBodyText(`${urlLabel}\n${comp.description}`, 9);
    }
  }

  // Risks
  addHeading(`Risks & Mitigations (${r.riskAssessment.risks.length})`);
  if (r.riskAssessment.risks.length === 0) {
    addBodyText("No specific risks recorded.", 9.5);
  } else {
    for (const risk of r.riskAssessment.risks) {
      ensureSpace(16);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(17, 17, 17);
      doc.text(`${risk.name} [${risk.severity.toUpperCase()}]`, margin, y);
      y += 4;
      addBodyText(`${risk.description}\nMitigation: ${risk.mitigation}`, 9);
    }
  }

  // Roadmap
  if (r.nextSteps.length > 0) {
    addHeading("90-Day Action Roadmap");
    r.nextSteps.forEach((step, idx) => {
      addBodyText(`${idx + 1}. ${step}`, 9.5);
    });
  }

  // Pivots
  if (r.pivotSuggestions && r.pivotSuggestions.length > 0) {
    addHeading("Pivot & Niche Suggestions");
    r.pivotSuggestions.forEach((pivot, idx) => {
      addBodyText(`${idx + 1}. ${pivot}`, 9.5);
    });
  }

  // SWOT
  if (r.swotAnalysis) {
    addHeading("SWOT Analysis");
    const swotSections = [
      ["Strengths", r.swotAnalysis.strengths],
      ["Weaknesses", r.swotAnalysis.weaknesses],
      ["Opportunities", r.swotAnalysis.opportunities],
      ["Threats", r.swotAnalysis.threats],
    ] as const;
    for (const [label, items] of swotSections) {
      if (!items || items.length === 0) continue;
      ensureSpace(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(17, 17, 17);
      doc.text(label, margin, y);
      y += 4;
      items.forEach((item) => addBodyText(`• ${item}`, 9));
    }
  }

  // Methodology note
  addHeading("Methodology & Estimates Note");
  addBodyText(
    "Market sizing figures and dimension scores are AI-generated structured estimates based on the problem description and stated assumptions. Always validate customer willingness-to-pay directly before committing capital.",
    8.5,
    [104, 108, 112]
  );

  doc.save(`IdeaProbe-Report-${validation.id || "export"}.pdf`);
}
