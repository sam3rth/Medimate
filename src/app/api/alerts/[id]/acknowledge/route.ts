import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { acknowledgeAlert } from "@/services/database/alerts";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { const auth = await requireAuthenticatedUser(request, "/api/alerts/[id]/acknowledge"); if ("error" in auth) return auth.error; try { const { id } = await params; const alert = await acknowledgeAlert(auth.supabase, auth.user.id, z.string().uuid().parse(id)); return apiSuccess({ alert }); } catch { return apiError("Unable to acknowledge alert.", "ALERT_ACKNOWLEDGE_FAILED", 400, "/api/alerts/[id]/acknowledge"); } }
