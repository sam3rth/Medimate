"use client";

import { useState, useEffect } from "react";
import type { ClinicalSummaryResult, PatientFullHistory } from "@/services/ai/clinicalSummaryGenerator";
import { generateDoctorSummaryPdf } from "@/services/pdf/doctorSummaryPdf";

type DoctorSummaryData = {
  summary: ClinicalSummaryResult;
  history: PatientFullHistory;
  generatedAt: string;
};

export function DoctorSummaryModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [data, setData] = useState<DoctorSummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    setLoading(true);
    setError(null);

    fetch("/api/doctor-summary")
      .then((res) => {
        if (!res.ok) throw new Error("Could not compile medical summary.");
        return res.json();
      })
      .then((json) => {
        if (!mounted) return;
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || "Failed to load doctor summary.");
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!data) return;
    setDownloading(true);
    try {
      generateDoctorSummaryPdf(data.history, data.summary, data.generatedAt);
    } catch {
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const p = data?.history.profile;
  const bmi =
    p?.weightKg && p?.heightCm && p.heightCm > 0
      ? (p.weightKg / Math.pow(p.heightCm / 100, 2)).toFixed(1)
      : null;

  const severeAllergies = data?.history.allergies.filter((a) => a.severity === "severe") || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-900/60 backdrop-blur-md animate-fade-in print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-surface-200 overflow-hidden print:max-h-none print:shadow-none print:border-none print:rounded-none">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-medical-500 via-teal-400 to-cyan-500 print:hidden" />

        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 border-b border-surface-200 bg-surface-50/50 print:bg-white print:border-b-2 print:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="pulse-dot bg-medical-500 print:hidden" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-medical-600">
                Clinical Handover
              </p>
              {data?.summary.isAiGenerated && (
                <span className="rounded-full bg-medical-100 px-2 py-0.5 text-[11px] font-semibold text-medical-700">
                  ✨ Gemini AI Briefing
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Doctor Medical Summary & Health Dossier
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Complete clinical history formatted for physician consultation and intake.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5 print:hidden">
            <button
              onClick={handlePrint}
              disabled={loading || !data}
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-surface-100 disabled:opacity-50"
              title="Print via browser"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24-1.076-.673-2.684-1.002-3.829m13.064 3.829c.24-1.076.673-2.684 1.002-3.829m-14.066 0A9 9 0 0 1 12 3c3.21 0 6.012 1.688 7.582 4.225M4.718 10h14.564M6 21h12a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2Z" />
              </svg>
              Print
            </button>
            <button
              onClick={handleDownload}
              disabled={loading || !data || downloading}
              className="btn-primary text-xs px-4 py-2.5 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              {downloading ? "Preparing PDF…" : "Download PDF"}
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-surface-100 hover:text-slate-600"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Modal Content / Preview Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 print:p-2 print:overflow-visible">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full border-4 border-medical-200 border-t-medical-600 animate-spin" />
              <div>
                <p className="font-semibold text-slate-800">Compiling Medical History…</p>
                <p className="text-xs text-slate-400 mt-1">
                  Synthesizing active conditions, medications, lab findings, and clinical briefing.
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="p-6 rounded-2xl border border-red-200 bg-red-50 text-center space-y-3">
              <p className="font-semibold text-red-800">Failed to load medical summary</p>
              <p className="text-xs text-red-600">{error}</p>
              <button
                onClick={() => {
                  setError(null);
                  setLoading(true);
                  fetch("/api/doctor-summary")
                    .then((r) => r.json())
                    .then(setData)
                    .catch((e) => setError(e.message))
                    .finally(() => setLoading(false));
                }}
                className="btn-secondary text-xs px-4 py-2"
              >
                Retry
              </button>
            </div>
          ) : data ? (
            <>
              {/* Patient Banner */}
              <div className="rounded-2xl border border-surface-200 bg-surface-50 p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block uppercase font-medium">Patient Name</span>
                  <span className="font-bold text-slate-800 text-sm">{p?.fullName || "Not specified"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-medium">Age & Gender</span>
                  <span className="font-semibold text-slate-700">
                    {p?.age ? `${p.age} yrs` : "—"} / {p?.gender || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-medium">Blood Group</span>
                  <span className="font-bold text-medical-700">{p?.bloodGroup || "—"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block uppercase font-medium">Height & Weight (BMI)</span>
                  <span className="font-semibold text-slate-700">
                    {p?.heightCm ? `${p.heightCm}cm` : "—"} / {p?.weightKg ? `${p.weightKg}kg` : "—"}{" "}
                    {bmi ? `(${bmi} BMI)` : ""}
                  </span>
                </div>
              </div>

              {/* Severe Allergy Alert if exists */}
              {severeAllergies.length > 0 && (
                <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 flex-shrink-0 mt-0.5">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-red-900 text-sm">Critical Adverse Reaction / Allergy Alert</p>
                    <p className="text-xs text-red-700 mt-1">
                      Severe allergic reactions documented:{" "}
                      <span className="font-semibold">
                        {severeAllergies.map((a) => `${a.allergen} (${a.reaction || "Anaphylaxis risk"})`).join(", ")}
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {/* Clinical Briefing */}
              <div className="rounded-2xl border border-medical-200 bg-medical-50/50 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-medical-800">
                    Clinical Executive Summary (For Consulting Doctor)
                  </h3>
                  <span className="text-[11px] text-medical-600 font-medium">Fast 60-second read</span>
                </div>

                <div className="space-y-3 text-xs leading-relaxed text-slate-700">
                  <p>
                    <strong className="text-slate-900 font-semibold block mb-0.5">Patient Baseline:</strong>
                    {data.summary.overview}
                  </p>
                  <p>
                    <strong className="text-slate-900 font-semibold block mb-0.5">Active Conditions Context:</strong>
                    {data.summary.activeIssues}
                  </p>
                  <p>
                    <strong className="text-slate-900 font-semibold block mb-0.5">Pharmacotherapy & Allergy Cautions:</strong>
                    {data.summary.medicationAlerts}
                  </p>
                  <p>
                    <strong className="text-slate-900 font-semibold block mb-0.5">Diagnostic Workup Highlights:</strong>
                    {data.summary.diagnosticHighlights}
                  </p>
                </div>

                {data.summary.suggestedReviewPoints.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-medical-200/80">
                    <p className="font-semibold text-xs text-slate-900 mb-2">Prioritized Physician Review Points:</p>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                      {data.summary.suggestedReviewPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Medications Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                  Current Medications ({data.history.medications.length})
                </h4>
                {data.history.medications.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No active medications documented.</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-surface-200">
                    <table className="min-w-full text-xs text-left divide-y divide-surface-200">
                      <thead className="bg-surface-100 font-semibold text-slate-600">
                        <tr>
                          <th className="p-3">Medication Name</th>
                          <th className="p-3">Dosage</th>
                          <th className="p-3">Frequency</th>
                          <th className="p-3">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-100">
                        {data.history.medications.map((m) => (
                          <tr key={m.id} className="hover:bg-surface-50/50">
                            <td className="p-3 font-semibold text-slate-900">{m.medicationName}</td>
                            <td className="p-3 text-slate-600">{m.dosage || "—"}</td>
                            <td className="p-3 text-slate-600">{m.frequency || "—"}</td>
                            <td className="p-3 text-slate-400">{m.notes || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Documented Conditions */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                  Documented Medical Conditions ({data.history.conditions.length})
                </h4>
                {data.history.conditions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No chronic conditions recorded.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {data.history.conditions.map((c) => (
                      <div key={c.id} className="rounded-xl border border-surface-200 p-3 bg-white text-xs">
                        <p className="font-semibold text-slate-800">{c.conditionName}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {c.diagnosedAt ? `Diagnosed: ${new Date(c.diagnosedAt).toLocaleDateString()}` : "Ongoing"}
                        </p>
                        {c.notes && <p className="text-slate-500 mt-1">{c.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Reports & Diagnostics */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                  Diagnostic Reports on File ({data.history.reports.length})
                </h4>
                {data.history.reports.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No diagnostic reports uploaded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {data.history.reports.slice(0, 4).map((r) => {
                      const a = (Array.isArray(r.report_analyses) ? r.report_analyses[0] : r.report_analyses) as { summary?: string; abnormal_findings?: string[] } | undefined;
                      const fileName = r.file_name || (r as Record<string, unknown>).filename as string || "Medical Report";
                      return (
                        <div key={r.id} className="rounded-xl border border-surface-200 p-3 text-xs bg-white">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-800">{fileName}</span>
                            <span className="text-[11px] text-slate-400">
                              {new Date(r.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          {a && (
                            <div className="mt-1.5 space-y-1">
                              {a.summary && <p className="text-slate-600">{a.summary}</p>}
                              {a.abnormal_findings && a.abnormal_findings.length > 0 && (
                                <p className="text-amber-700 font-medium">
                                  Flagged: {a.abnormal_findings.join("; ")}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Physician Consultation Writing Box */}
              <div className="rounded-2xl border border-dashed border-slate-300 p-4 bg-surface-50/50">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Physician Consultation & Orders (Printable)
                </p>
                <p className="text-[11px] text-slate-400 mb-4">
                  For doctor notes, prescriptions, observations, and referral instructions during the consultation.
                </p>
                <div className="space-y-3 pt-2">
                  <div className="h-px bg-slate-200 w-full" />
                  <div className="h-px bg-slate-200 w-full" />
                  <div className="h-px bg-slate-200 w-full" />
                </div>
                <div className="mt-4 flex justify-between text-[11px] text-slate-400">
                  <span>Doctor Signature: _______________________</span>
                  <span>Date: ______________</span>
                </div>
              </div>

              {/* Disclaimer */}
              <p className="text-[11px] text-slate-400 leading-relaxed text-center pt-2">
                Medimate is a supportive patient health workspace and does not provide independent clinical diagnoses.
                This summary compiles patient-reported history and digital records for healthcare provider reference.
              </p>
            </>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-surface-200 bg-surface-50 flex items-center justify-between print:hidden">
          <span className="text-xs text-slate-400">
            {data?.generatedAt ? `Generated: ${new Date(data.generatedAt).toLocaleString()}` : "Ready to export"}
          </span>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-secondary text-xs px-4 py-2">
              Close
            </button>
            <button
              onClick={handleDownload}
              disabled={loading || !data || downloading}
              className="btn-primary text-xs px-4 py-2"
            >
              {downloading ? "Generating PDF…" : "Download Full PDF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
