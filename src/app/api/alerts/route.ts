import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { listAlerts } from "@/services/database/alerts";
export async function GET(request: Request) { const auth = await requireAuthenticatedUser(request, "/api/alerts"); if ("error" in auth) return auth.error; try { return apiSuccess({ alerts: await listAlerts(auth.supabase, auth.user.id) }); } catch { return apiError("Unable to load alerts.", "ALERTS_LOAD_FAILED", 500, "/api/alerts"); } }
