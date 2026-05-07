import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { serverEnv } from "@/lib/serverEnv";
import { evaluateRuleBasedSeverity } from "@/services/safety/severityValidator";
import type { SymptomCheckResult } from "@/types/medical";

const genAI = new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });

const symptomResultSchema = z.object({
  message: z.string().min(1),
  severity: z.enum(["LOW", "MODERATE", "HIGH", "EMERGENCY"]),
  requiresImmediate: z.boolean()
});

function extractJsonObject(raw: string): string {
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("AI response did not contain a JSON object.");
  }

  return raw.slice(firstBrace, lastBrace + 1);
}

export async function evaluateSymptoms(symptoms: string): Promise<SymptomCheckResult> {
  const ruleResult = evaluateRuleBasedSeverity(symptoms);
  if (ruleResult) {
    return ruleResult;
  }

  const response = await genAI.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "You are a health support assistant, not a diagnosing doctor.",
              "Use cautious language. Never claim certainty. Always recommend doctor consultation.",
              "Return JSON only with keys: message, severity, requiresImmediate.",
              `Symptoms: ${symptoms}`
            ].join("\n")
          }
        ]
      }
    ]
  });

  const rawText = response.text ?? "";
  const parsedJson = JSON.parse(extractJsonObject(rawText));
  const parsed = symptomResultSchema.parse(parsedJson);

  return {
    message: parsed.message,
    severity: parsed.severity,
    requiresImmediate: Boolean(parsed.requiresImmediate)
  };
}
