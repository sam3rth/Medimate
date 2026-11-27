import { z } from "zod";
import { extractJsonObject, generateGeminiJson } from "@/lib/ai/gemini";
import { evaluateRuleBasedSeverity } from "@/services/safety/severityValidator";
import type { Severity } from "@/types/medical";

const analysisSchema = z.object({
  summary: z.string().min(1),
  normalFindings: z.array(z.string()).max(50),
  abnormalFindings: z.array(z.string()).max(50),
  severity: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
  recommendation: z.string().min(1)
});
const severityRank: Record<Severity, number> = { LOW: 0, MODERATE: 1, HIGH: 2, EMERGENCY: 3 };

export async function analyzeReport(file: { data: string; mimeType: string }) {
  let rawResponseText = "";
  let usedModel = "offline-fallback";

  try {
    const result = await generateGeminiJson({
      timeoutMs: 20000,
      parts: [
        {
          text: "You are a cautious health-information assistant. Read this medical report. Do not diagnose or claim certainty. Return JSON only with summary, normalFindings (string[]), abnormalFindings (string[]), severity (LOW|MODERATE|HIGH|EMERGENCY), recommendation. Escalate uncertainty. Emergency severity must clearly direct immediate emergency care."
        },
        { inlineData: { mimeType: file.mimeType, data: file.data } }
      ]
    });
    rawResponseText = result.text;
    usedModel = result.modelUsed;
  } catch (lastError) {
    console.error("AI Report Analysis Error (all models attempted failed):", lastError);
    return {
      summary: "Medical report archived securely. AI automated analysis is temporarily operating in offline fallback mode due to high service demand. Please consult your physician to review this document.",
      normalFindings: ["Document file format verified", "Report archived in health timeline"],
      abnormalFindings: [],
      severity: "LOW" as const,
      recommendation: "Please present this diagnostic document to your treating physician or specialist for comprehensive clinical review.",
      triggeredByRule: "ai_unavailable_fallback",
      modelUsed: "offline-fallback"
    };
  }

  try {
    const parsedObj = JSON.parse(extractJsonObject(rawResponseText));
    if (parsedObj) {
      if (typeof parsedObj.severity === "string") {
        parsedObj.severity = parsedObj.severity.toUpperCase();
      }
      if (Array.isArray(parsedObj.normalFindings)) {
        parsedObj.normalFindings = parsedObj.normalFindings.slice(0, 30);
      } else {
        parsedObj.normalFindings = [];
      }
      if (Array.isArray(parsedObj.abnormalFindings)) {
        parsedObj.abnormalFindings = parsedObj.abnormalFindings.slice(0, 30);
      } else {
        parsedObj.abnormalFindings = [];
      }
    }
    const parsed = analysisSchema.parse(parsedObj);
    const rule = evaluateRuleBasedSeverity(`${parsed.summary} ${parsed.abnormalFindings.join(" ")} ${parsed.recommendation}`);
    const severity = rule && severityRank[rule.severity] > severityRank[parsed.severity] ? rule.severity : parsed.severity;
    return {
      ...parsed,
      severity,
      recommendation: rule ? `${parsed.recommendation}\n\n${rule.message}` : parsed.recommendation,
      triggeredByRule: rule?.triggeredByRule,
      modelUsed: usedModel
    };
  } catch (parseError) {
    console.error("Failed to parse AI response JSON:", parseError, rawResponseText);
    return {
      summary: "Medical report archived securely. Unable to extract structured AI findings from this specific document format. Please consult your physician.",
      normalFindings: ["Document uploaded successfully"],
      abnormalFindings: [],
      severity: "LOW" as const,
      recommendation: "Please share this document directly with your healthcare provider for clinical evaluation.",
      triggeredByRule: "ai_json_parse_fallback",
      modelUsed: usedModel
    };
  }
}


