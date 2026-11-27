import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { deleteReport, getReport } from "@/services/database/reports";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthenticatedUser(request, "/api/reports/[id]");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const report = await getReport(auth.supabase, auth.user.id, z.string().uuid().parse(id));
    return report ? apiSuccess({ report }) : apiError("Report not found.", "REPORT_NOT_FOUND", 404, "/api/reports/[id]");
  } catch {
    return apiError("Unable to load report.", "REPORT_LOAD_FAILED", 400, "/api/reports/[id]");
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthenticatedUser(request, "/api/reports/[id]");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const parsedId = z.string().uuid().parse(id);
    const success = await deleteReport(auth.supabase, auth.user.id, parsedId);
    if (!success) {
      return apiError("Report not found.", "REPORT_NOT_FOUND", 404, "/api/reports/[id]");
    }
    return apiSuccess({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/reports/[id] error:", error);
    return apiError("Unable to delete report.", "REPORT_DELETE_FAILED", 500, "/api/reports/[id]");
  }
}

