"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface SymptomMessage {
  id: string;
  message_type: "USER" | "ASSISTANT";
  content: string;
  created_at: string;
}

interface SymptomData {
  id: string;
  initial_symptom?: string;
  detected_severity?: string;
  requires_immediate_medical_attention?: boolean;
  symptom_messages?: SymptomMessage[];
}

interface ReportAnalysis {
  id: string;
  overall_severity?: string;
  summary?: string;
  abnormal_findings?: string[];
  normal_findings?: string[];
  recommendation?: string;
}

interface ReportData {
  id: string;
  filename?: string;
  file_name?: string;
  mime_type?: string;
  analysis_status?: string;
  analysis?: ReportAnalysis;
}

interface TimelineEvent {
  id: string;
  event_title: string;
  event_description: string | null;
  event_type: string;
  created_at: string;
  session_id?: string;
  report_id?: string;
  symptom_data?: SymptomData | null;
  report_data?: ReportData | null;
}

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "SYMPTOM" | "REPORT">("ALL");
  const [expandedTranscripts, setExpandedTranscripts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/timeline");
      const data = await res.json();
      if (data.events) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error("Failed to load timeline", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTranscript = (eventId: string) => {
    setExpandedTranscripts((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  const filteredEvents = events.filter((e) => {
    if (filter === "SYMPTOM") {
      return e.event_type.includes("SYMPTOM") || Boolean(e.symptom_data);
    }
    if (filter === "REPORT") {
      return e.event_type.includes("REPORT") || Boolean(e.report_data);
    }
    return true;
  });

  const getSeverityBadge = (severity?: string) => {
    const sev = (severity || "LOW").toUpperCase();
    switch (sev) {
      case "EMERGENCY":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-600 border border-rose-200 animate-pulse">
            <span className="h-2 w-2 rounded-full bg-rose-600"></span>
            EMERGENCY
          </span>
        );
      case "HIGH":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 border border-amber-200">
            <span className="h-2 w-2 rounded-full bg-amber-600"></span>
            HIGH SEVERITY
          </span>
        );
      case "MODERATE":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 border border-blue-200">
            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
            MODERATE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 border border-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            STABLE / LOW
          </span>
        );
    }
  };

  return (
    <section className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-600 uppercase tracking-wider bg-teal-50 px-3 py-1 rounded-full mb-2 border border-teal-100">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Interactive Medical Journal
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Health Activity & Timeline</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time feed of symptom queries, AI medical reviews, and report diagnostic findings.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              filter === "ALL" ? "bg-white text-slate-900 shadow-sm font-semibold" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All Logs ({events.length})
          </button>
          <button
            onClick={() => setFilter("SYMPTOM")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              filter === "SYMPTOM" ? "bg-white text-teal-700 shadow-sm font-semibold" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Symptom Checks
          </button>
          <button
            onClick={() => setFilter("REPORT")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              filter === "REPORT" ? "bg-white text-blue-700 shadow-sm font-semibold" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Report Analyses
          </button>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-600 rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Loading medical activity feed...</p>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-8">
          {filteredEvents.map((event) => {
            const isSymptom = event.event_type.includes("SYMPTOM") || Boolean(event.symptom_data);
            const isReport = event.event_type.includes("REPORT") || Boolean(event.report_data);
            const userMessages = event.symptom_data?.symptom_messages?.filter((m) => m.message_type === "USER") || [];
            const aiMessages = event.symptom_data?.symptom_messages?.filter((m) => m.message_type === "ASSISTANT") || [];
            const initialSymptom = event.symptom_data?.initial_symptom || userMessages[0]?.content;
            const reportFile = event.report_data?.filename || event.report_data?.file_name;
            const analysis = event.report_data?.analysis;
            const isExpanded = Boolean(expandedTranscripts[event.id]);

            return (
              <div key={event.id} className="relative group">
                {/* Timeline Icon Node */}
                <div
                  className={`absolute -left-[calc(1.5rem+17px)] sm:-left-[calc(2rem+17px)] top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-white shadow-sm transition-transform group-hover:scale-110 ${
                    isSymptom
                      ? "border-teal-500 text-teal-600"
                      : isReport
                      ? "border-blue-500 text-blue-600"
                      : "border-slate-400 text-slate-500"
                  }`}
                >
                  {isSymptom ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  ) : isReport ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>

                {/* Timeline Card */}
                <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow p-5 sm:p-6 space-y-4">
                  {/* Event Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${
                          isSymptom
                            ? "bg-teal-50 text-teal-700 border border-teal-100"
                            : isReport
                            ? "bg-blue-50 text-blue-700 border border-blue-100"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isSymptom ? "Symptom Check" : isReport ? "Report Analysis" : "Health Log"}
                      </span>
                      <h2 className="font-semibold text-slate-900 text-base">{event.event_title}</h2>
                    </div>

                    <div className="flex items-center gap-3">
                      {isSymptom && getSeverityBadge(event.symptom_data?.detected_severity)}
                      {isReport && getSeverityBadge(analysis?.overall_severity)}
                      <time className="text-xs text-slate-400 font-medium">
                        {new Date(event.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </div>
                  </div>

                  {/* SYMPTOM EVENT DETAILS */}
                  {isSymptom && (
                    <div className="space-y-4">
                      {/* Actual Symptom User Asked */}
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          <svg className="w-3.5 h-3.5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                          </svg>
                          User Reported Symptoms:
                        </div>
                        <p className="text-slate-800 text-sm font-medium leading-relaxed italic">
                          &quot;{initialSymptom || event.event_description || "Symptom inquiry submitted for evaluation."}&quot;
                        </p>
                      </div>

                      {/* AI Advice Summary */}
                      {aiMessages.length > 0 && (
                        <div className="bg-teal-50/50 rounded-xl p-4 border border-teal-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-teal-800 flex items-center gap-1.5">
                              <svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              AI Assessment & Guidance
                            </span>
                            <button
                              onClick={() => toggleTranscript(event.id)}
                              className="text-xs text-teal-700 hover:text-teal-900 font-semibold underline underline-offset-2 flex items-center gap-1"
                            >
                              {isExpanded ? "Hide Full Session" : "View Full Chat Transcript"}
                              <svg className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {aiMessages[aiMessages.length - 1]?.content.slice(0, 300)}
                            {aiMessages[aiMessages.length - 1]?.content.length > 300 ? "..." : ""}
                          </p>
                        </div>
                      )}

                      {/* Full Transcript Modal/Accordion */}
                      {isExpanded && userMessages.length > 0 && (
                        <div className="bg-slate-900 text-slate-100 rounded-xl p-4 space-y-3 max-h-80 overflow-y-auto border border-slate-800 text-xs">
                          <p className="text-teal-400 font-semibold uppercase tracking-wider mb-2">Full Diagnostic Session Transcript</p>
                          {event.symptom_data?.symptom_messages?.map((msg) => (
                            <div
                              key={msg.id}
                              className={`p-3 rounded-lg ${
                                msg.message_type === "USER" ? "bg-slate-800 text-white font-medium" : "bg-teal-950/80 text-teal-100 border border-teal-800/40"
                              }`}
                            >
                              <div className="text-[10px] font-bold text-slate-400 mb-1 uppercase">
                                {msg.message_type === "USER" ? "Patient" : "Medimate AI Assistant"}
                              </div>
                              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* REPORT EVENT DETAILS */}
                  {isReport && (
                    <div className="space-y-4">
                      {/* Uploaded File Badge */}
                      {reportFile && (
                        <div className="flex items-center justify-between bg-blue-50/60 p-3 rounded-xl border border-blue-100">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-blue-500 text-white rounded-lg">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-900">{reportFile}</p>
                              <p className="text-[11px] text-slate-500">Document analyzed by AI clinical extractor</p>
                            </div>
                          </div>
                          <Link
                            href="/reports"
                            className="px-3 py-1.5 text-xs font-semibold bg-white text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors shadow-2xs"
                          >
                            Open Reports Tab
                          </Link>
                        </div>
                      )}

                      {/* Summary */}
                      {analysis?.summary && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">AI Executive Summary</h4>
                          <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                            {analysis.summary}
                          </p>
                        </div>
                      )}

                      {/* Abnormal & Normal Findings */}
                      {analysis && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          {/* Abnormal */}
                          {analysis.abnormal_findings && analysis.abnormal_findings.length > 0 && (
                            <div className="bg-rose-50/60 rounded-xl p-3.5 border border-rose-100 space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                                <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                Flagged Abnormal Findings ({analysis.abnormal_findings.length})
                              </div>
                              <ul className="space-y-1 text-xs text-rose-900">
                                {analysis.abnormal_findings.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5 font-medium">
                                    <span className="text-rose-500 font-bold">•</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Normal */}
                          {analysis.normal_findings && analysis.normal_findings.length > 0 && (
                            <div className="bg-emerald-50/60 rounded-xl p-3.5 border border-emerald-100 space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Normal Parameters ({analysis.normal_findings.length})
                              </div>
                              <ul className="space-y-1 text-xs text-emerald-900">
                                {analysis.normal_findings.slice(0, 4).map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-1.5">
                                    <span className="text-emerald-500 font-bold">•</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Recommendation Box */}
                      {analysis?.recommendation && (
                        <div className="bg-amber-50/60 rounded-xl p-3.5 border border-amber-200/80 space-y-1">
                          <div className="text-xs font-bold text-amber-800 flex items-center gap-1">
                            <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Medical Recommendations
                          </div>
                          <p className="text-xs text-amber-900 leading-relaxed font-medium">
                            {analysis.recommendation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Fallback description if neither symptom nor report data */}
                  {!isSymptom && !isReport && event.event_description && (
                    <p className="text-sm text-slate-600 leading-relaxed">{event.event_description}</p>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 max-w-md mx-auto my-8">
          <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto border border-teal-100">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">No Timeline Records Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Your medical activity log is empty. Try submitting a symptom check or analyzing a lab report to populate your health timeline.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/symptom-checker"
              className="px-4 py-2 text-xs font-semibold bg-teal-600 text-white rounded-xl shadow-sm hover:bg-teal-700 transition-colors"
            >
              Start Symptom Check
            </Link>
            <Link
              href="/reports"
              className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
            >
              Upload Report
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
