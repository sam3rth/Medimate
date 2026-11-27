import { jsPDF } from "jspdf";
import type { Profile, Medication, Allergy, ChronicCondition } from "@/types/profile";

export function generatePatientPortfolioPdf(data: {
  profile: Profile | null;
  medications: Medication[];
  allergies: Allergy[];
  conditions: ChronicCondition[];
  reportsCount?: number;
}) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const p = data.profile;
  const name = p?.fullName || "Patient Health Record";
  const dateStr = new Date().toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Colors
  const primaryColor = [13, 148, 136]; // Teal 600
  const darkTextColor = [30, 41, 59]; // Slate 800
  const lightBgColor = [240, 253, 250]; // Teal 50
  const borderLineColor = [204, 251, 241]; // Teal 100

  let y = 15;
  const margin = 15;
  const contentWidth = 180;

  function checkPageBreak(requiredHeight: number) {
    if (y + requiredHeight > 280) {
      doc.addPage();
      y = 15;
    }
  }

  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 24, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("MEDIMATE • PATIENT MEDICAL PORTFOLIO", margin, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Generated on: ${dateStr}`, margin + 120, 15);

  y = 32;

  // Emergency Health ID Box
  doc.setFillColor(lightBgColor[0], lightBgColor[1], lightBgColor[2]);
  doc.roundedRect(margin, y, contentWidth, 38, 3, 3, "F");
  doc.setDrawColor(borderLineColor[0], borderLineColor[1], borderLineColor[2]);
  doc.roundedRect(margin, y, contentWidth, 38, 3, 3, "S");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
  doc.text(name, margin + 6, y + 9);

  // Blood Group Badge
  if (p?.bloodGroup) {
    doc.setFillColor(220, 38, 38); // Red
    doc.roundedRect(margin + 140, y + 4, 32, 10, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`BLOOD: ${p.bloodGroup}`, margin + 142, y + 10.5);
  }

  // Vitals Row inside ID box
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  const ageText = p?.age ? `${p.age} Yrs` : "N/A";
  const genderText = p?.gender ? p.gender.toUpperCase() : "N/A";
  const weightText = p?.weightKg ? `${p.weightKg} kg` : "N/A";
  const heightText = p?.heightCm ? `${p.heightCm} cm` : "N/A";

  // Calculate BMI
  let bmiText = "N/A";
  if (p?.weightKg && p?.heightCm) {
    const hM = p.heightCm / 100;
    const bmi = (p.weightKg / (hM * hM)).toFixed(1);
    bmiText = `${bmi}`;
  }

  doc.text(`Age: ${ageText}   |   Gender: ${genderText}   |   Weight: ${weightText}   |   Height: ${heightText}   |   BMI: ${bmiText}`, margin + 6, y + 19);

  // Emergency Contact
  const contactName = p?.emergencyContactName || "Not specified";
  const contactPhone = p?.emergencyContactPhone || "Not specified";
  doc.setFont("helvetica", "bold");
  doc.text(`Emergency Contact:`, margin + 6, y + 29);
  doc.setFont("helvetica", "normal");
  doc.text(`${contactName} (${contactPhone})`, margin + 42, y + 29);

  y += 46;

  // Section 1: Active Prescription Medications
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("1. ACTIVE PRESCRIPTION MEDICATIONS", margin, y);
  y += 5;

  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  if (data.medications.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("No active prescription medications documented.", margin, y);
    y += 8;
  } else {
    data.medications.forEach((m, idx) => {
      checkPageBreak(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
      doc.text(`${idx + 1}. ${m.medicationName}`, margin + 3, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const dosageStr = m.dosage ? `Dosage: ${m.dosage}` : "";
      const freqStr = m.frequency ? `Frequency: ${m.frequency}` : "";
      const details = [dosageStr, freqStr].filter(Boolean).join("  |  ");
      doc.text(details || "Active prescription", margin + 60, y);
      y += 6;
    });
    y += 4;
  }

  // Section 2: Documented Allergies & Sensitivities
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("2. DOCUMENTED ALLERGIES & SENSITIVITIES", margin, y);
  y += 5;

  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  if (data.allergies.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("No known drug or environmental allergies reported.", margin, y);
    y += 8;
  } else {
    data.allergies.forEach((a, idx) => {
      checkPageBreak(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);

      if (a.severity === "severe") {
        doc.setTextColor(220, 38, 38); // Red
      } else if (a.severity === "moderate") {
        doc.setTextColor(217, 119, 6); // Amber
      } else {
        doc.setTextColor(16, 185, 129); // Green
      }

      doc.text(`${idx + 1}. ${a.allergen}`, margin + 3, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const sevStr = a.severity ? `Severity: ${a.severity.toUpperCase()}` : "";
      const reactStr = a.reaction ? `Reaction: ${a.reaction}` : "";
      const details = [sevStr, reactStr].filter(Boolean).join("  |  ");
      doc.text(details || "Documented sensitivity", margin + 60, y);
      y += 6;
    });
    y += 4;
  }

  // Section 3: Chronic Medical Conditions
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text("3. CHRONIC MEDICAL CONDITIONS", margin, y);
  y += 5;

  doc.line(margin, y, margin + contentWidth, y);
  y += 6;

  if (data.conditions.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("No chronic conditions currently documented.", margin, y);
    y += 8;
  } else {
    data.conditions.forEach((c, idx) => {
      checkPageBreak(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(darkTextColor[0], darkTextColor[1], darkTextColor[2]);
      doc.text(`${idx + 1}. ${c.conditionName}`, margin + 3, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const dxStr = c.diagnosedAt ? `Diagnosed: ${c.diagnosedAt}` : "";
      const notesStr = c.notes ? `Notes: ${c.notes}` : "";
      const details = [dxStr, notesStr].filter(Boolean).join("  |  ");
      doc.text(details || "Active condition", margin + 60, y);
      y += 6;
    });
    y += 4;
  }

  // Footer Disclaimer
  checkPageBreak(20);
  y += 6;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text("Medimate Health Portfolio • Emergency Clinical Record • Supportive information compiled for physician handoff.", margin, y);

  doc.save(`Patient_Medical_Portfolio_${name.replace(/\s+/g, "_")}.pdf`);
}
