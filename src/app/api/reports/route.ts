import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { createReport, listReports } from "@/services/database/reports";
import { createTimelineEvent } from "@/services/database/timeline";
const permittedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const maxBytes = 10 * 1024 * 1024;

export async function GET(request: Request) { const auth = await requireAuthenticatedUser(request, "/api/reports"); if ("error" in auth) return auth.error; try { return apiSuccess({ reports: await listReports(auth.supabase, auth.user.id) }); } catch { return apiError("Unable to load reports.", "REPORTS_LOAD_FAILED", 500, "/api/reports"); } }

export async function POST(request: Request) {
  const auth = await requireAuthenticatedUser(request, "/api/reports"); if ("error" in auth) return auth.error;
  try {
    const form = await request.formData(); const file = form.get("file");
    if (!(file instanceof File) || !permittedTypes.has(file.type) || file.size > maxBytes) return apiError("Upload a PDF, JPG, or PNG report no larger than 10 MB.", "INVALID_REPORT_FILE", 400, "/api/reports");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_"); const path = `${auth.user.id}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabaseAdmin.storage.from("medical-reports").upload(path, file, { contentType: file.type, upsert: true });
    if (uploadError) throw uploadError;
    const report = await createReport(supabaseAdmin, { userId: auth.user.id, fileName: file.name, storagePath: path, mimeType: file.type, fileSizeBytes: file.size });
    await createTimelineEvent(supabaseAdmin, auth.user.id, "REPORT_UPLOADED", "Medical report uploaded", file.name, "REPORT", report.id);
    return apiSuccess({ report }, 201);
  } catch (error) { console.error("POST /api/reports error:", error); return apiError("Unable to upload report.", "REPORT_UPLOAD_FAILED", 500, "/api/reports"); }
}
