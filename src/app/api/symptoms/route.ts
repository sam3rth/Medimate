import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { symptomMessageSchema } from "@/lib/validators/medical";
import { evaluateSymptoms } from "@/services/ai/symptomEvaluator";
import { createSeverityAlert } from "@/services/database/alerts";
import { addSymptomMessage, createSymptomSession, listSymptomSessions, updateSessionSeverity } from "@/services/database/symptoms";
import { createTimelineEvent } from "@/services/database/timeline";

export async function GET(request: Request) {
  const auth = await requireAuthenticatedUser(request, "/api/symptoms");
  if ("error" in auth) return auth.error;
  try { return apiSuccess({ sessions: await listSymptomSessions(auth.supabase, auth.user.id) }); }
  catch { return apiError("Unable to load symptom sessions.", "SYMPTOMS_LOAD_FAILED", 500, "/api/symptoms"); }
}

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser(request, "/api/symptoms");
  if ("error" in auth) return auth.error;
  try {
    const input = symptomMessageSchema.parse(await request.json());
    const session = input.sessionId ? { id: input.sessionId } : await createSymptomSession(auth.supabase, auth.user.id, input.symptoms);
    await addSymptomMessage(auth.supabase, auth.user.id, session.id, "USER", input.symptoms);
    const result = await evaluateSymptoms(input.symptoms);
    await addSymptomMessage(auth.supabase, auth.user.id, session.id, "ASSISTANT", result.message);
    await updateSessionSeverity(auth.supabase, session.id, result.severity, result.requiresImmediate, result.triggeredByRule);
    await createTimelineEvent(auth.supabase, auth.user.id, "SYMPTOM_SESSION", "Symptom check completed", `Severity: ${result.severity}`, "SYMPTOM", session.id);
    const alert = await createSeverityAlert(auth.supabase, auth.user.id, result.severity, result.message, "SYMPTOM_SESSION", session.id, result.triggeredByRule);
    return apiSuccess({ sessionId: session.id, result, alert }, 201);
  } catch (error) {
    console.error("POST /api/symptoms error:", error);
    return apiError(error instanceof z.ZodError ? "Invalid request payload." : "Unable to complete symptom check safely.", error instanceof z.ZodError ? "VALIDATION_ERROR" : "SYMPTOM_CHECK_FAILED", error instanceof z.ZodError ? 400 : 500, "/api/symptoms");
  }
}
