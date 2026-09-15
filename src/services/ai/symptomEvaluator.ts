import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { evaluateRuleBasedSeverity } from "@/services/safety/severityValidator";
import { serverEnv } from "@/lib/serverEnv";
import type { SymptomCheckResult } from "@/types/medical";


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

  try {
    const candidateModels = ["gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.6-flash"];
    const genAI = new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });
    let rawText = "";

    for (const model of candidateModels) {
      try {
        const response = await genAI.models.generateContent({
          model,
          contents: [
            {
              role: "user",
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
            }
          ]
        });

        rawText = response.text ?? "";
        if (rawText) break;
      } catch {
        // try next model
      }
    }

    if (!rawText) {
      throw new Error("All AI symptom evaluation model attempts failed.");
    }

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

