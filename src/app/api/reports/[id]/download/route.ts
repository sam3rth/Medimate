import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { getReport } from "@/services/database/reports";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthenticatedUser(request, "/api/reports/[id]/download");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const parsedId = z.string().uuid().parse(id);
    const report = await getReport(auth.supabase, auth.user.id, parsedId);
    if (!report) return apiError("Report not found.", "REPORT_NOT_FOUND", 404, "/api/reports/[id]/download");

    const storagePath = report.storage_path || report.file_path;
    if (!storagePath) return apiError("Report file path missing.", "FILE_NOT_FOUND", 404, "/api/reports/[id]/download");

    const { data, error } = await supabaseAdmin.storage.from("medical-reports").createSignedUrl(storagePath, 3600);
    if (error || !data?.signedUrl) {
      throw error || new Error("Failed to generate download URL");
    }

    return apiSuccess({ signedUrl: data.signedUrl, fileName: report.filename || report.file_name });
  } catch (error) {
    console.error("GET /api/reports/[id]/download error:", error);
    return apiError("Unable to download report file.", "DOWNLOAD_FAILED", 500, "/api/reports/[id]/download");
  }
}
