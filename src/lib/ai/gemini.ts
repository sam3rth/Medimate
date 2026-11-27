import { GoogleGenAI, type Part } from "@google/genai";
import { serverEnv } from "@/lib/serverEnv";

export const CANDIDATE_GEMINI_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash"
] as const;

export function extractJsonObject(raw: string): string {
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace < 0 || lastBrace <= firstBrace) {
    throw new Error("AI response did not contain a JSON object.");
  }
  return raw.slice(firstBrace, lastBrace + 1);
}

/**
 * Runs generateContent across fast Gemini candidate models with a per-request timeout
 * and JSON response mode, returning the first valid text response and model name.
 */
export async function generateGeminiJson(options: {
  parts: Part[];
  timeoutMs?: number;
}): Promise<{ text: string; modelUsed: string }> {
  const apiKey = serverEnv.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const timeoutMs = options.timeoutMs ?? 12000;
  let lastError: unknown = null;

  for (const model of CANDIDATE_GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: options.parts }],
        config: {
          responseMimeType: "application/json",
          abortSignal: AbortSignal.timeout(timeoutMs)
        }
      });

      const text = response.text ?? "";
      if (text.trim()) {
        return { text, modelUsed: model };
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini model attempts failed.");
}
