import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { analyzeReport } from "@/services/ai/reportAnalyzer";
import { createSeverityAlert } from "@/services/database/alerts";
import { getReport, setReportStatus } from "@/services/database/reports";
import { createTimelineEvent } from "@/services/database/timeline";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuthenticatedUser(request, "/api/reports/[id]/analyze");
  if ("error" in auth) return auth.error;

  let reportId: string | null = null;
  try {
    const { id } = await params;
    reportId = z.string().uuid().parse(id);
    const report = await getReport(auth.supabase, auth.user.id, reportId);
    if (!report) return apiError("Report not found.", "REPORT_NOT_FOUND", 404, "/api/reports/[id]/analyze");

    await setReportStatus(auth.supabase, report.id, auth.user.id, "ANALYZING");
    const filePath = report.file_path || report.storage_path;
    const { data: blob, error: downloadError } = await supabaseAdmin.storage.from("medical-reports").download(filePath);
    if (downloadError || !blob) throw downloadError ?? new Error("Download failed");

    const analysis = await analyzeReport({
      data: Buffer.from(await blob.arrayBuffer()).toString("base64"),
      mimeType: report.mime_type
    });

    const payload: Record<string, unknown> = {
      report_id: report.id,
      user_id: auth.user.id,
      summary: analysis.summary,
      normal_findings: analysis.normalFindings,
      abnormal_findings: analysis.abnormalFindings,
      overall_severity: analysis.severity,
      recommendation: analysis.recommendation,
      requires_doctor_visit: analysis.severity === "HIGH" || analysis.severity === "EMERGENCY",
      analysis_model: analysis.modelUsed || "gemini-flash-lite-latest",
      analysis_completed_at: new Date().toISOString()
    };

    const { data: saved, error: saveError } = await supabaseAdmin
      .from("report_analyses")
      .upsert(payload, { onConflict: "report_id" })
      .select("*")
      .single();
    if (saveError) throw saveError;

    await setReportStatus(auth.supabase, report.id, auth.user.id, "COMPLETED");
    await createTimelineEvent(
      auth.supabase,
      auth.user.id,
      "REPORT_ANALYZED",
      "Medical report analyzed",
      `Severity: ${analysis.severity}`,
      "REPORT",
      report.id
    );
    const alert = await createSeverityAlert(
      auth.supabase,
      auth.user.id,
      analysis.severity,
      analysis.recommendation,
      "REPORT_ANALYSIS",
      report.id,
      analysis.triggeredByRule
    );
    return apiSuccess({ analysis: saved, alert });
  } catch (error) {
    if (reportId) {
      await setReportStatus(
        auth.supabase,
        reportId,
        auth.user.id,
        "FAILED",
        error instanceof Error ? error.message : "Analysis failed"
      ).catch(() => undefined);
    }
    console.error("POST /api/reports/[id]/analyze error:", error);
    return apiError("Unable to analyze this report safely.", "REPORT_ANALYSIS_FAILED", 500, "/api/reports/[id]/analyze");
  }
}

