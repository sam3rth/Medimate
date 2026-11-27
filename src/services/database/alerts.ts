import type { SupabaseClient } from "@supabase/supabase-js";
import type { Severity } from "@/types/medical";

export async function createSeverityAlert(client: SupabaseClient, userId: string, severity: Severity, message: string, sourceType: "SYMPTOM" | "REPORT" | "SYMPTOM_SESSION" | "REPORT_ANALYSIS", sourceId: string, triggeredByRule?: string) {
  if (severity !== "HIGH" && severity !== "EMERGENCY") return null;

  let mappedSourceType = sourceType;
  if (sourceType === "SYMPTOM") {
    mappedSourceType = "SYMPTOM_SESSION";
  } else if (sourceType === "REPORT") {
    mappedSourceType = "REPORT_ANALYSIS";
  }

  const payload: Record<string, unknown> = {
    user_id: userId,
    alert_severity: severity,
    alert_message: message,
    source_type: mappedSourceType,
    source_id: sourceId,
    triggered_by_rule: triggeredByRule ?? null,
    triggered_by_ai_assessment: !triggeredByRule,
    acknowledged_by_user: false
  };

  const { data, error } = await client.from("severity_alerts").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function listAlerts(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("severity_alerts").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  if (!data || data.length === 0) return [];

  // Filter out any orphaned report alerts for reports that no longer exist
  const { data: reports } = await client.from("medical_reports").select("id").eq("user_id", userId);
  const validReportIds = new Set((reports || []).map((r) => r.id));

  const validAlerts = data.filter((a) => {
    if (a.source_type === "REPORT" || a.source_type === "REPORT_ANALYSIS") {
      return validReportIds.has(a.source_id);
    }
    return true;
  });

  return validAlerts;
}

export async function acknowledgeAlert(client: SupabaseClient, userId: string, id: string) {
  const payload: Record<string, unknown> = {
    acknowledged_by_user: true,
    acknowledged_at: new Date().toISOString()
  };
  const { data, error } = await client.from("severity_alerts").update(payload).eq("id", id).eq("user_id", userId).select("*").single();
  if (error) throw error;
  return data;
}

