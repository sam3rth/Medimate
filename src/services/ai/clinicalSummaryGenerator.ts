import { GoogleGenAI } from "@google/genai";
import { serverEnv } from "@/lib/serverEnv";
import type { Allergy, ChronicCondition, Medication, Profile } from "@/types/profile";

export type PatientFullHistory = {
  profile: Profile | null;
  medications: Medication[];
  allergies: Allergy[];
  conditions: ChronicCondition[];
  reports: Array<{
    id: string;
    file_name?: string;
    filename?: string;
    status?: string;
    analysis_status?: string;
    created_at: string;
    report_analyses?: Record<string, unknown> | Record<string, unknown>[];
  }>;
  recentEvents: Array<{
    event_type: string;
    title: string;
    description: string | null;
    created_at: string;
  }>;
};

export type ClinicalSummaryResult = {
  overview: string;
  activeIssues: string;
  medicationAlerts: string;
  diagnosticHighlights: string;
  suggestedReviewPoints: string[];
  isAiGenerated: boolean;
};

export async function generateClinicalSummary(
  data: PatientFullHistory
): Promise<ClinicalSummaryResult> {
  try {
    const ai = new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });

      const patientContext = JSON.stringify({
        patient: {
          name: data.profile?.fullName ?? "Not recorded",
          age: data.profile?.age ?? "Not recorded",
          gender: data.profile?.gender ?? "Not recorded",
          bloodGroup: data.profile?.bloodGroup ?? "Not recorded",
          weightKg: data.profile?.weightKg ?? "Not recorded",
          heightCm: data.profile?.heightCm ?? "Not recorded",
        },
        activeConditions: data.conditions.map((c) => ({
          name: c.conditionName,
          diagnosedAt: c.diagnosedAt,
          notes: c.notes,
        })),
        currentMedications: data.medications.map((m) => ({
          name: m.medicationName,
          dosage: m.dosage,
          frequency: m.frequency,
        })),
        documentedAllergies: data.allergies.map((a) => ({
          allergen: a.allergen,
          severity: a.severity,
          reaction: a.reaction,
        })),
        recentLabAndImagingReports: data.reports.slice(0, 5).map((r) => {
          const a = (Array.isArray(r.report_analyses) ? r.report_analyses[0] : r.report_analyses) as Record<string, unknown> | undefined;
          const fileName = r.file_name || (r as Record<string, unknown>).filename as string || "Report";
          return {
            fileName,
            date: r.created_at,
            analysis: a
              ? {
                  severity: a.overall_severity || a.severity,
                  summary: a.summary,
                  abnormalFindings: a.abnormal_findings,
                }
              : null,
          };
        }),
      });

      const candidateModels = ["gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.6-flash"];
      let raw = "";

      for (const model of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are an expert clinical medical documentation specialist preparing a structured "Physician Handoff Briefing" for a doctor seeing this patient for the first time.
Based on the patient data provided below, produce a concise, professional, high-yield clinical briefing.

Return ONLY a JSON object with this exact structure:
{
  "overview": "A 2-sentence executive summary of the patient profile, main active concerns, and general stability.",
  "activeIssues": "A concise paragraph summarizing active chronic conditions, duration, and clinical context.",
  "medicationAlerts": "A concise paragraph covering current drug regimen and critical allergy contraindications or interaction flags.",
  "diagnosticHighlights": "Key insights and abnormal markers from recent laboratory tests or imaging reports (or 'No recent abnormal diagnostics on file' if none).",
  "suggestedReviewPoints": ["Array of 3 to 4 concise, high-priority bullet points for the physician to evaluate or reconcile during this consultation."]
}

Do NOT wrap in markdown fences or include conversational filler.
Patient Data:
${patientContext}`,
                  },
                ],
              },
            ],
          });
          raw = response.text ?? "";
          if (raw) break;
        } catch {
          // try next candidate model
        }
      }
      const firstBrace = raw.indexOf("{");
      const lastBrace = raw.lastIndexOf("}");
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        const parsed = JSON.parse(raw.slice(firstBrace, lastBrace + 1));
        return {
          overview: parsed.overview || "Clinical summary prepared from patient health records.",
          activeIssues: parsed.activeIssues || "See active conditions listing below.",
          medicationAlerts: parsed.medicationAlerts || "See current medications and allergy roster below.",
          diagnosticHighlights: parsed.diagnosticHighlights || "Review individual reports below.",
          suggestedReviewPoints: Array.isArray(parsed.suggestedReviewPoints)
            ? parsed.suggestedReviewPoints
            : ["Review current medication tolerance and adherence", "Evaluate ongoing condition management"],
          isAiGenerated: true,
        };
    }
  } catch (err) {
    console.error("Clinical Summary Generation Error:", err);
    // Fallback to algorithmic synthesis on AI failure or rate limit
  }

  // Deterministic fallback synthesis
  return synthesizeDeterministicSummary(data);
}

function synthesizeDeterministicSummary(data: PatientFullHistory): ClinicalSummaryResult {
  const p = data.profile;
  const name = p?.fullName || "Patient";
  const ageStr = p?.age ? `${p.age}-year-old` : "";
  const genderStr = p?.gender && p.gender !== "prefer_not_to_say" ? p.gender : "individual";
  const conditionCount = data.conditions.length;
  const medCount = data.medications.length;
  const allergyCount = data.allergies.length;

  const overview = `${name} is a ${ageStr} ${genderStr} with ${conditionCount} documented active condition${conditionCount === 1 ? "" : "s"} and ${medCount} current prescription${medCount === 1 ? "" : "s"}. This summary compiles baseline vitals, pharmacotherapy, allergy flags, and diagnostic history for clinical handover.`;

  const activeIssues = conditionCount > 0
    ? `Active clinical conditions on file: ${data.conditions.map((c) => c.conditionName + (c.diagnosedAt ? ` (dx: ${c.diagnosedAt})` : "")).join(", ")}.`
    : "No chronic conditions currently documented in patient profile.";

  const severeAllergies = data.allergies.filter((a) => a.severity === "severe");
  const allergyNote = severeAllergies.length > 0
    ? `ALERT: Severe adverse reaction(s) documented for: ${severeAllergies.map((a) => a.allergen + (a.reaction ? ` [${a.reaction}]` : "")).join(", ")}.`
    : allergyCount > 0
    ? `Documented allergies: ${data.allergies.map((a) => `${a.allergen} (${a.severity})`).join(", ")}.`
    : "No known drug or environmental allergies reported by patient.";

  const medNote = medCount > 0
    ? `Active medication regimen consists of ${medCount} agent(s): ${data.medications.map((m) => `${m.medicationName}${m.dosage ? ` ${m.dosage}` : ""}${m.frequency ? ` (${m.frequency})` : ""}`).join(", ")}.`
    : "No active prescription medications documented.";

  const medicationAlerts = `${allergyNote} ${medNote}`;

  const abnormalFindings: string[] = [];
  data.reports.forEach((r) => {
    const list = Array.isArray(r.report_analyses) ? r.report_analyses : (r.report_analyses ? [r.report_analyses] : []);
    list.forEach((a) => {
      const abnormal = (a as Record<string, unknown>).abnormal_findings as string[] | undefined;
      if (abnormal && abnormal.length > 0) {
        abnormalFindings.push(...abnormal);
      }
    });
  });

  const diagnosticHighlights = abnormalFindings.length > 0
    ? `Diagnostic investigations indicate markers requiring clinical attention: ${abnormalFindings.slice(0, 5).join("; ")}.`
    : data.reports.length > 0
    ? `${data.reports.length} diagnostic report(s) archived with no flagged critical abnormalities.`
    : "No diagnostic lab or imaging reports currently on record.";

  const suggestedReviewPoints = [
    medCount > 0 ? "Perform comprehensive medication reconciliation against current symptoms." : "Establish baseline medication history.",
    severeAllergies.length > 0 ? "Verify allergy contraindications prior to any new prescribing." : "Confirm allergy status and environmental sensitivities.",
    conditionCount > 0 ? "Review chronic condition management protocols and symptom progression." : "Conduct routine health screening and baseline vitals assessment.",
  ];

  return {
    overview,
    activeIssues,
    medicationAlerts,
    diagnosticHighlights,
    suggestedReviewPoints,
    isAiGenerated: false,
  };
}
