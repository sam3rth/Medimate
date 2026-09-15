import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { listTimelineEvents } from "@/services/database/timeline";
export async function GET(request: Request) { const auth = await requireAuthenticatedUser(request, "/api/timeline"); if ("error" in auth) return auth.error; try { return apiSuccess({ events: await listTimelineEvents(auth.supabase, auth.user.id) }); } catch { return apiError("Unable to load timeline.", "TIMELINE_LOAD_FAILED", 500, "/api/timeline"); } }
