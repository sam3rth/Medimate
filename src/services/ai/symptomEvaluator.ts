import { z } from "zod";
import { extractJsonObject, generateGeminiJson } from "@/lib/ai/gemini";
import { evaluateRuleBasedSeverity } from "@/services/safety/severityValidator";
import type { SymptomCheckResult } from "@/types/medical";

const symptomResultSchema = z.object({
  message: z.string().min(1),
  severity: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
  requiresImmediate: z.boolean()
});

export async function evaluateSymptoms(symptoms: string): Promise<SymptomCheckResult> {
  const ruleResult = evaluateRuleBasedSeverity(symptoms);
  if (ruleResult) {
    return ruleResult;
  }

  try {
    const { text: rawText } = await generateGeminiJson({
      parts: [
        {
          text: [
            "You are a health support assistant, not a diagnosing doctor.",
            "Use cautious language. Never claim certainty. Always recommend doctor consultation.",
            "Return JSON only with keys: message, severity, requiresImmediate.",
            "severity MUST be one of: LOW, MODERATE, HIGH, EMERGENCY.",
            `Symptoms: ${symptoms}`
          ].join("\n")
        }
      ]
    });

    const parsedJson = JSON.parse(extractJsonObject(rawText));
    if (parsedJson && typeof parsedJson.severity === "string") {
      parsedJson.severity = parsedJson.severity.toUpperCase();
    }
    const parsed = symptomResultSchema.parse(parsedJson);

    return {
      message: parsed.message,
      severity: parsed.severity,
      requiresImmediate: Boolean(parsed.requiresImmediate)
    };
  } catch (err) {
    console.error("AI Symptom Evaluation Error:", err);
    return {
      severity: "MODERATE",
      requiresImmediate: false,
      triggeredByRule: "ai_unavailable_fallback",
      message:
        "Medimate cannot complete an AI-assisted symptom review right now. Because symptoms still need appropriate care, please contact a licensed healthcare professional if they persist, worsen, or concern you. If you develop severe or emergency symptoms, call your local emergency number immediately."
    };
  }
}
