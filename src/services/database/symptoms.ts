import type { SupabaseClient } from "@supabase/supabase-js";
import type { Severity } from "@/types/medical";

export async function createSymptomSession(client: SupabaseClient, userId: string, initialSymptom?: string) {
  const payload: Record<string, unknown> = {
    user_id: userId,
    initial_symptom: initialSymptom ?? "Symptom evaluation",
    session_status: "ACTIVE",
    possible_conditions: [],
    recommended_actions: [],
    requires_immediate_medical_attention: false,
    started_at: new Date().toISOString()
  };
  const { data, error } = await client.from("symptom_sessions").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function addSymptomMessage(client: SupabaseClient, userId: string, sessionId: string, role: "USER" | "ASSISTANT", content: string, modelUsed = "gemini-flash-lite-latest") {
  const payload: Record<string, unknown> = {
    session_id: sessionId,
    user_id: userId,
    message_type: role,
    content,
    model_used: role === "ASSISTANT" ? modelUsed : null
  };
  const { data, error } = await client.from("symptom_messages").insert(payload).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateSessionSeverity(client: SupabaseClient, sessionId: string, severity: Severity, requiresImmediate?: boolean, trigger?: string) {
  const payload: Record<string, unknown> = {
    detected_severity: severity,
    requires_immediate_medical_attention: Boolean(requiresImmediate),
    severity_trigger: trigger ?? null
  };
  const { error } = await client.from("symptom_sessions").update(payload).eq("id", sessionId);
  if (error) throw error;
}

export async function listSymptomSessions(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("symptom_sessions").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getSymptomSession(client: SupabaseClient, userId: string, id: string) {
  const { data: session, error } = await client.from("symptom_sessions").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!session) return null;
  const { data: messages, error: messagesError } = await client.from("symptom_messages").select("*").eq("session_id", id).order("created_at");
  if (messagesError) throw messagesError;
  return { ...session, messages: messages ?? [] };
}
