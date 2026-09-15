import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { evaluateSymptoms } from "@/services/ai/symptomEvaluator";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  symptoms: z.string().min(3)
});

const SYMPTOM_DISCLAIMER =
  "This is not medical advice and not a diagnosis. Always consult a licensed physician. In an emergency, call your local emergency number immediately.";

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser(request, "/api/ai/symptom-check");
  if ("error" in auth) {
    return auth.error;
  }

  try {
    const body = await request.json();
    const parsedBody = requestSchema.parse(body);

    const result = await evaluateSymptoms(parsedBody.symptoms);

    return NextResponse.json({
      ...result,
      disclaimer: SYMPTOM_DISCLAIMER
    });
  } catch (error) {
    const isValidationError = error instanceof z.ZodError;
    return apiError(
      isValidationError ? "Invalid request payload." : "Failed to evaluate symptoms safely.",
      isValidationError ? "VALIDATION_ERROR" : "SYMPTOM_CHECK_FAILED",
      isValidationError ? 400 : 500,
      "/api/ai/symptom-check"
    );
  }
}
