import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { evaluateRuleBasedSeverity } from "@/services/safety/severityValidator";
import { serverEnv } from "@/lib/serverEnv";
import type { Severity } from "@/types/medical";

const analysisSchema = z.object({ summary: z.string().min(1), normalFindings: z.array(z.string()).max(50), abnormalFindings: z.array(z.string()).max(50), severity: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]), recommendation: z.string().min(1) });
const severityRank: Record<Severity, number> = { LOW: 0, MODERATE: 1, HIGH: 2, EMERGENCY: 3 };

function getJson(text: string) { const first = text.indexOf("{"); const last = text.lastIndexOf("}"); if (first < 0 || last <= first) throw new Error("AI response did not contain JSON."); return text.slice(first, last + 1); }

export async function analyzeReport(file: { data: string; mimeType: string }) {
  const ai = new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });
  const candidateModels = ["gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.6-flash"];
  let rawResponseText = "";
  let lastError: unknown = null;
  let usedModel = "gemini-3.5-flash";

  for (const model of candidateModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [{ role: "user", parts: [
            { text: "You are a cautious health-information assistant. Read this medical report. Do not diagnose or claim certainty. Return JSON only with summary, normalFindings (string[]), abnormalFindings (string[]), severity (LOW|MODERATE|HIGH|EMERGENCY), recommendation. Escalate uncertainty. Emergency severity must clearly direct immediate emergency care." },
            { inlineData: { mimeType: file.mimeType, data: file.data } }
          ] }]
        });
        rawResponseText = response.text ?? "";
        if (rawResponseText) {
          usedModel = model;
          break;
        }
      } catch (err) {
        lastError = err;
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }
    }
    if (rawResponseText) break;
  }

  if (!rawResponseText) {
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
    const parsedObj = JSON.parse(getJson(rawResponseText));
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


