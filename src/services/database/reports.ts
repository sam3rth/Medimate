import type { SupabaseClient } from "@supabase/supabase-js";

export async function listReports(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("medical_reports").select("*, report_analyses(*)").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getReport(client: SupabaseClient, userId: string, id: string) {
  const { data, error } = await client.from("medical_reports").select("*, report_analyses(*)").eq("id", id).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createReport(client: SupabaseClient, input: { userId: string; fileName: string; storagePath: string; mimeType: string; fileSizeBytes: number }) {
  const payload: Record<string, unknown> = {
    user_id: input.userId,
    filename: input.fileName,
    file_path: input.storagePath,
    file_size_bytes: input.fileSizeBytes,
    mime_type: input.mimeType,
    report_type: "OTHER",
    uploaded_at: new Date().toISOString(),
    extraction_status: "COMPLETED",
    analysis_status: "PENDING"
  };
  const { data, error } = await client.from("medical_reports").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function setReportStatus(client: SupabaseClient, id: string, userId: string, status: string, extractionError?: string) {
  let mappedStatus = status;
  if (status === "UPLOADED" || status === "EXTRACTING" || status === "ANALYZING") {
    mappedStatus = "PENDING";
  }
  const payload: Record<string, unknown> = {
    analysis_status: mappedStatus,
    extraction_error: extractionError ?? null
  };
  const { error } = await client.from("medical_reports").update(payload).eq("id", id).eq("user_id", userId);
  if (error) throw error;
}

export async function deleteReport(client: SupabaseClient, userId: string, id: string) {
  const report = await getReport(client, userId, id);
  if (!report) return false;
  const storagePath = report.storage_path || report.file_path;
  if (storagePath) {
    await client.storage.from("medical-reports").remove([storagePath]);
  }
  // Delete associated severity alerts and timeline events instantly
  await client.from("severity_alerts").delete().eq("source_id", id).eq("user_id", userId);
  await client.from("timeline_events").delete().eq("source_id", id).eq("user_id", userId);
  const { error } = await client.from("medical_reports").delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
  return true;
}

