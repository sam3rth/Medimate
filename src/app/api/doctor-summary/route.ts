import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { getProfile, listAllergies, listConditions, listMedications } from "@/services/database/profile";
import { listReports } from "@/services/database/reports";
import { listTimelineEvents } from "@/services/database/timeline";
import { generateClinicalSummary, type PatientFullHistory } from "@/services/ai/clinicalSummaryGenerator";

type TimelineRow = {
  event_type: string;
  event_title?: string;
  title?: string;
  event_description?: string | null;
  description?: string | null;
  created_at: string;
};

export async function GET(request: Request) {
  const path = "/api/doctor-summary";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const [profile, medications, allergies, conditions, reports, timeline] = await Promise.all([
      getProfile(auth.supabase, auth.user.id),
      listMedications(auth.supabase, auth.user.id),
      listAllergies(auth.supabase, auth.user.id),
      listConditions(auth.supabase, auth.user.id),
      listReports(auth.supabase, auth.user.id),
      listTimelineEvents(auth.supabase, auth.user.id).catch(() => []),
    ]);

    const typedTimeline = (timeline ?? []) as unknown as TimelineRow[];

    const history: PatientFullHistory = {
      profile,
      medications,
      allergies,
      conditions,
      reports: (reports ?? []) as unknown as PatientFullHistory["reports"],
      recentEvents: typedTimeline.slice(0, 10).map((e) => ({
        event_type: e.event_type,
        title: e.event_title ?? e.title ?? e.event_type,
        description: e.event_description ?? e.description ?? null,
        created_at: e.created_at,
      })),
    };

    const summary = await generateClinicalSummary(history);

    return apiSuccess({
      summary,
      history,
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return apiError(
      "Unable to compile patient medical history summary.",
      "DOCTOR_SUMMARY_FAILED",
      500,
      path
    );
  }
}
