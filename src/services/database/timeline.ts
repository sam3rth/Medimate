import type { SupabaseClient } from "@supabase/supabase-js";

export async function createTimelineEvent(client: SupabaseClient, userId: string, eventType: string, title: string, description?: string, sourceType?: "SYMPTOM" | "REPORT" | "MANUAL", sourceId?: string) {
  // Map legacy eventType/sourceType values to valid database check constraint values if needed
  let mappedEventType = eventType.toUpperCase();
  if (mappedEventType === "SYMPTOM_CHECK" || mappedEventType === "SYMPTOM" || mappedEventType === "SYMPTOM_SESSION") {
    mappedEventType = "SYMPTOM_SESSION";
  } else if (mappedEventType === "REPORT_UPLOAD" || mappedEventType === "REPORT_UPLOADED" || mappedEventType === "REPORT") {
    mappedEventType = "REPORT_UPLOADED";
  } else if (mappedEventType === "REPORT_ANALYZE" || mappedEventType === "REPORT_ANALYZED") {
    mappedEventType = "REPORT_ANALYZED";
  }

  const payload: Record<string, unknown> = {
    user_id: userId,
    event_type: mappedEventType,
    event_title: title,
    event_description: description ?? null,
    event_date: new Date().toISOString(),
    is_important: false,
    tags: [mappedEventType],
    session_id: sourceType === "SYMPTOM" ? sourceId : null,
    report_id: sourceType === "REPORT" ? sourceId : null
  };

  const { error } = await client.from("timeline_events").insert(payload);
  if (error) throw error;
}

export async function listTimelineEvents(client: SupabaseClient, userId: string) {
  const { data: events, error } = await client
    .from("timeline_events")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!events || events.length === 0) return [];

  // Gather unique session and report IDs
  const sessionIds = Array.from(new Set(events.map((e) => e.session_id).filter(Boolean)));
  const reportIds = Array.from(new Set(events.map((e) => e.report_id).filter(Boolean)));

  // Fetch symptom sessions and messages
  const symptomMap = new Map<string, Record<string, unknown>>();
  if (sessionIds.length > 0) {
    const { data: sessions } = await client
      .from("symptom_sessions")
      .select("*, symptom_messages(*)")
      .in("id", sessionIds);
    if (sessions) {
      sessions.forEach((s) => {
        // Sort messages chronologically
        const messages = (s.symptom_messages || []).sort(
          (a: { created_at: string }, b: { created_at: string }) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        symptomMap.set(s.id, { ...s, symptom_messages: messages });
      });
    }
  }

  // Fetch medical reports and analyses
  const reportMap = new Map<string, Record<string, unknown>>();
  if (reportIds.length > 0) {
    const { data: reports } = await client
      .from("medical_reports")
      .select("*, report_analyses(*)")
      .in("id", reportIds);
    if (reports) {
      reports.forEach((r) => {
        const analysis = r.report_analyses && r.report_analyses.length > 0 ? r.report_analyses[0] : null;
        reportMap.set(r.id, { ...r, analysis });
      });
    }
  }

  // Combine event data
  return events.map((event) => {
    const symptomData = event.session_id ? symptomMap.get(event.session_id) || null : null;
    const reportData = event.report_id ? reportMap.get(event.report_id) || null : null;

    return {
      ...event,
      symptom_data: symptomData,
      report_data: reportData,
    };
  });
}

