import jsPDF from "jspdf";
import type { ClinicalSummaryResult, PatientFullHistory } from "@/services/ai/clinicalSummaryGenerator";

export function generateDoctorSummaryPdf(
  data: PatientFullHistory,
  summary: ClinicalSummaryResult,
  generatedAt: string
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Helper for page break
  function checkPageBreak(neededSpace: number) {
    if (y + neededSpace > pageHeight - 20) {
      doc.addPage();
      y = margin + 10;
      drawHeaderSimple();
    }
  }

  function drawHeaderSimple() {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("MEDIMATE CLINICAL HEALTH DOSSIER — CONFIDENTIAL", margin, 10);
    doc.setFont("helvetica", "normal");
    doc.text(`Patient: ${data.profile?.fullName || "Not specified"}`, pageWidth - margin, 10, { align: "right" });
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, 12, pageWidth - margin, 12);
  }

  // --- TOP ACCENT BAR ---
  doc.setFillColor(13, 148, 136); // #0d9488 medical teal
  doc.rect(0, 0, pageWidth, 5, "F");

  // --- MAIN HEADER ---
  y = 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text("MEDIMATE CLINICAL HEALTH DOSSIER", margin, y);

  y += 5.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Comprehensive Medical History & Physician Consultation Briefing", margin, y);

  // Top right metadata box
  const dateStr = new Date(generatedAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  doc.setFontSize(8);
  doc.text(`Generated: ${dateStr}`, pageWidth - margin, y - 5.5, { align: "right" });
  doc.text("Status: Verified Patient Record", pageWidth - margin, y - 1.5, { align: "right" });

  y += 4;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // --- SECTION: PATIENT DEMOGRAPHICS & VITALS ---
  const p = data.profile;
  const bmi =
    p?.weightKg && p?.heightCm && p.heightCm > 0
      ? (p.weightKg / Math.pow(p.heightCm / 100, 2)).toFixed(1)
      : null;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "F");
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "S");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text("PATIENT DEMOGRAPHICS & BASELINE PARAMETERS", margin + 4, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);

  const col1 = margin + 4;
  const col2 = margin + 50;
  const col3 = margin + 98;
  const col4 = margin + 140;

  doc.text(`Name: ${p?.fullName || "Not recorded"}`, col1, y + 11);
  doc.text(`Age / Gender: ${p?.age ?? "—"} yrs / ${p?.gender || "—"}`, col1, y + 17);

  doc.text(`Blood Group: ${p?.bloodGroup || "Not recorded"}`, col2, y + 11);
  doc.text(`Height: ${p?.heightCm ? `${p.heightCm} cm` : "—"}`, col2, y + 17);

  doc.text(`Weight: ${p?.weightKg ? `${p.weightKg} kg` : "—"}`, col3, y + 11);
  doc.text(`BMI: ${bmi ? `${bmi} kg/m²` : "—"}`, col3, y + 17);

  doc.text(`Emergency Contact: ${p?.emergencyContactName || "—"}`, col4, y + 11);
  doc.text(`Phone: ${p?.emergencyContactPhone || "—"}`, col4, y + 17);

  y += 28;

  // --- SECTION: ALLERGIES & ADVERSE REACTIONS ---
  const severeAllergies = data.allergies.filter((a) => a.severity === "severe");
  const hasAllergies = data.allergies.length > 0;

  checkPageBreak(25);
  if (severeAllergies.length > 0) {
    // Red alert box for severe allergies
    doc.setFillColor(254, 242, 242); // red-50
    doc.roundedRect(margin, y, contentWidth, 16, 2, 2, "F");
    doc.setDrawColor(248, 113, 113);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, contentWidth, 16, 2, 2, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(185, 28, 28);
    doc.text("CRITICAL ADVERSE REACTION / ALLERGY ALERT", margin + 4, y + 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(153, 27, 27);
    const allergyListStr = severeAllergies
      .map((a) => `${a.allergen} (SEVERE${a.reaction ? ` - Reaction: ${a.reaction}` : ""})`)
      .join("; ");
    doc.text(allergyListStr, margin + 4, y + 10.5, { maxWidth: contentWidth - 8 });
    y += 19;
  } else if (hasAllergies) {
    doc.setFillColor(254, 252, 232); // amber-50
    doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "F");
    doc.setDrawColor(251, 191, 36);
    doc.roundedRect(margin, y, contentWidth, 14, 2, 2, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(180, 83, 9);
    doc.text("DOCUMENTED ALLERGIES", margin + 4, y + 4.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    const allergyListStr = data.allergies
      .map((a) => `${a.allergen} [${a.severity}${a.reaction ? `: ${a.reaction}` : ""}]`)
      .join(", ");
    doc.text(allergyListStr, margin + 4, y + 9.5, { maxWidth: contentWidth - 8 });
    y += 17;
  } else {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("ALLERGIES: No known drug or substance allergies documented.", margin, y);
    y += 5;
  }

  // --- SECTION: CLINICAL EXECUTIVE BRIEFING (FOR CONSULTING PHYSICIAN) ---
  checkPageBreak(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 118, 110);
  doc.text("1. CLINICAL EXECUTIVE SUMMARY (FOR PHYSICIAN)", margin, y);
  y += 4.5;

  doc.setFillColor(240, 253, 250); // medical-50
  doc.setDrawColor(153, 246, 228);
  doc.setLineWidth(0.4);

  const overviewLines = doc.splitTextToSize(summary.overview, contentWidth - 8);
  const activeLines = doc.splitTextToSize(summary.activeIssues, contentWidth - 8);
  const medAlertLines = doc.splitTextToSize(summary.medicationAlerts, contentWidth - 8);
  const diagLines = doc.splitTextToSize(summary.diagnosticHighlights, contentWidth - 8);

  const boxHeight =
    overviewLines.length * 3.8 +
    activeLines.length * 3.8 +
    medAlertLines.length * 3.8 +
    diagLines.length * 3.8 +
    22;

  checkPageBreak(boxHeight);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, "F");
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, "S");

  let by = y + 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text("Patient Presentation & Baseline Status:", margin + 4, by);
  by += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(overviewLines, margin + 4, by);
  by += overviewLines.length * 3.8 + 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text("Active Conditions & Chronic Context:", margin + 4, by);
  by += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(activeLines, margin + 4, by);
  by += activeLines.length * 3.8 + 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text("Pharmacotherapy & Allergy Cautions:", margin + 4, by);
  by += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(medAlertLines, margin + 4, by);
  by += medAlertLines.length * 3.8 + 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text("Diagnostic & Lab Highlights:", margin + 4, by);
  by += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(diagLines, margin + 4, by);

  y += boxHeight + 6;

  // --- SECTION: SUGGESTED CLINICAL REVIEW POINTS ---
  if (summary.suggestedReviewPoints.length > 0) {
    checkPageBreak(25);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("Prioritized Clinical Review Points:", margin, y);
    y += 4;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    summary.suggestedReviewPoints.forEach((pt) => {
      const ptLines = doc.splitTextToSize(`•  ${pt}`, contentWidth - 5);
      doc.text(ptLines, margin + 2, y);
      y += ptLines.length * 3.8 + 1;
    });
    y += 3;
  }

  // --- SECTION: CURRENT MEDICATIONS ---
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 118, 110);
  doc.text(`2. CURRENT MEDICATIONS (${data.medications.length})`, margin, y);
  y += 4;

  if (data.medications.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("No active medications recorded.", margin, y);
    y += 5;
  } else {
    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text("MEDICATION NAME", margin + 3, y + 4.2);
    doc.text("DOSAGE", margin + 65, y + 4.2);
    doc.text("FREQUENCY", margin + 110, y + 4.2);
    doc.text("NOTES", margin + 145, y + 4.2);
    y += 6;

    data.medications.forEach((m, idx) => {
      checkPageBreak(8);
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 6, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(m.medicationName || "—", margin + 3, y + 4.2, { maxWidth: 58 });
      doc.text(m.dosage || "—", margin + 65, y + 4.2, { maxWidth: 40 });
      doc.text(m.frequency || "—", margin + 110, y + 4.2, { maxWidth: 32 });
      doc.text(m.notes || "—", margin + 145, y + 4.2, { maxWidth: 32 });
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6, pageWidth - margin, y + 6);
      y += 6;
    });
    y += 4;
  }

  // --- SECTION: ACTIVE CONDITIONS ---
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 118, 110);
  doc.text(`3. DOCUMENTED MEDICAL CONDITIONS (${data.conditions.length})`, margin, y);
  y += 4;

  if (data.conditions.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("No chronic conditions currently recorded.", margin, y);
    y += 5;
  } else {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text("CONDITION NAME", margin + 3, y + 4.2);
    doc.text("DIAGNOSED AT", margin + 80, y + 4.2);
    doc.text("NOTES", margin + 120, y + 4.2);
    y += 6;

    data.conditions.forEach((c, idx) => {
      checkPageBreak(8);
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 6, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(c.conditionName || "—", margin + 3, y + 4.2, { maxWidth: 74 });
      doc.text(c.diagnosedAt ? new Date(c.diagnosedAt).toLocaleDateString() : "—", margin + 80, y + 4.2);
      doc.text(c.notes || "—", margin + 120, y + 4.2, { maxWidth: 55 });
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6, pageWidth - margin, y + 6);
      y += 6;
    });
    y += 4;
  }

  // --- SECTION: RECENT DIAGNOSTIC REPORTS & LAB ANALYSES ---
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 118, 110);
  doc.text(`4. RECENT DIAGNOSTIC LAB & IMAGING INVESTIGATIONS (${data.reports.length})`, margin, y);
  y += 4;

  if (data.reports.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("No diagnostic reports uploaded yet.", margin, y);
    y += 5;
  } else {
    data.reports.slice(0, 4).forEach((r) => {
      const a = (Array.isArray(r.report_analyses) ? r.report_analyses[0] : r.report_analyses) as { summary?: string; overall_severity?: string; severity?: string; abnormal_findings?: string[] } | undefined;
      checkPageBreak(22);

      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, "F");
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, "S");

      const fileName = r.file_name || (r as Record<string, unknown>).filename as string || "Medical Report";
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(fileName, margin + 3, y + 4.5);

      const rDate = new Date(r.created_at).toLocaleDateString();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Date: ${rDate}`, margin + 120, y + 4.5);

      if (a) {
        doc.setFont("helvetica", "bold");
        const severity = a.overall_severity || a.severity;
        const sevColor =
          severity === "CRITICAL" || severity === "HIGH" || severity === "EMERGENCY"
            ? [220, 38, 38]
            : severity === "MODERATE"
            ? [217, 119, 6]
            : [16, 185, 129];
        doc.setTextColor(sevColor[0], sevColor[1], sevColor[2]);
        doc.text(`[${severity || "LOW"}]`, margin + 160, y + 4.5);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        const sumText = a.summary || "Analysis completed.";
        doc.text(sumText, margin + 3, y + 8.5, { maxWidth: contentWidth - 6 });

        if (a.abnormal_findings && a.abnormal_findings.length > 0) {
          doc.setFont("helvetica", "bold");
          doc.setTextColor(180, 83, 9);
          doc.text(`Abnormalities: ${a.abnormal_findings.join("; ")}`, margin + 3, y + 14, {
            maxWidth: contentWidth - 6,
          });
        }
      }
      y += 21;
    });
  }

  // --- SECTION: PHYSICIAN CONSULTATION & HANDWRITTEN NOTES ---
  checkPageBreak(35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 118, 110);
  doc.text("5. PHYSICIAN CONSULTATION & EVALUATION NOTES", margin, y);
  y += 4;

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, "S");

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text("Clinician observations, physical examination findings, updated prescription orders, or referral notes:", margin + 3, y + 4.5);

  // Ruled handwriting lines
  doc.setDrawColor(241, 245, 249);
  doc.line(margin + 3, y + 10, margin + contentWidth - 3, y + 10);
  doc.line(margin + 3, y + 15, margin + contentWidth - 3, y + 15);
  doc.line(margin + 3, y + 20, margin + contentWidth - 3, y + 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Physician Signature / Reg. No.: ____________________________    Date: ______________", margin + 3, y + 24);

  y += 30;

  // --- FOOTER ON ALL PAGES ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      "CONFIDENTIAL MEDICAL RECORD: This summary is prepared for clinical consultation and does not substitute for licensed diagnosis.",
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: "right" });
  }

  // Save the document
  const patientSafeName = (p?.fullName || "Patient").replace(/[^a-zA-Z0-9]/g, "_");
  const fileName = `Medimate_Doctor_Summary_${patientSafeName}_${dateStr.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
  doc.save(fileName);
}
