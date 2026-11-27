"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";

type ReportAnalysis = {
  severity?: string;
  overall_severity?: string;
  summary: string;
  normal_findings?: string[];
  abnormal_findings?: string[];
  recommendation: string;
  analysis_model?: string;
};

type Report = {
  id: string;
  file_name?: string;
  filename?: string;
  file_size_bytes?: number;
  mime_type?: string;
  status?: string;
  analysis_status?: string;
  created_at: string;
  report_analyses?: ReportAnalysis | ReportAnalysis[];
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expandedReports, setExpandedReports] = useState<Record<string, boolean>>({});
  const [openAnalyses, setOpenAnalyses] = useState<Record<string, boolean>>({});
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const r = await fetch("/api/reports");
      const b = await r.json();
      setReports(b.reports ?? []);
    } catch (e) {
      console.error("Failed to load reports:", e);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function uploadFile(file: File) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    const f = new FormData();
    f.append("file", file);
    try {
      const r = await fetch("/api/reports", { method: "POST", body: f });
      const b = await r.json();
      setMessage(
        r.ok
          ? "Upload complete! Click 'Analyse' to run an AI safety check."
          : b.error ?? "Upload failed. Use a PDF, JPG, or PNG under 10 MB."
      );
      if (r.ok) void load();
    } catch {
      setMessage("Failed to upload report file. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
  }

  async function analyze(id: string) {
    setAnalyzingId(id);
    setMessage("Analyzing report safely with AI…");
    try {
      const r = await fetch(`/api/reports/${id}/analyze`, { method: "POST" });
      const b = await r.json();
      if (r.ok) {
        setMessage("Analysis complete! Review your structured medical findings below.");
        setOpenAnalyses((prev) => ({ ...prev, [id]: true }));
      } else {
        setMessage(b.error ?? "Analysis could not be completed.");
      }
      void load();
    } catch {
      setMessage("An unexpected error occurred during report analysis.");
    } finally {
      setAnalyzingId(null);
    }
  }

  async function confirmDelete() {
    if (!deletingReport) return;
    setIsDeleting(true);
    try {
      const r = await fetch(`/api/reports/${deletingReport.id}`, { method: "DELETE" });
      if (r.ok) {
        setMessage("Report deleted successfully.");
        void load();
      } else {
        const b = await r.json();
        setMessage(b.error ?? "Failed to delete report.");
      }
    } catch {
      setMessage("Error deleting report.");
    } finally {
      setIsDeleting(false);
      setDeletingReport(null);
    }
  }

  async function handleDownload(id: string) {
    try {
      const res = await fetch(`/api/reports/${id}/download`);
      const data = await res.json();
      if (res.ok && data.signedUrl) {
        window.open(data.signedUrl, "_blank");
      } else {
        setMessage(data.error ?? "Could not retrieve file download link.");
      }
    } catch {
      setMessage("Failed to download file.");
    }
  }

  function handleAnalyseAllClick() {
    const unanalyzed = reports.find((r) => (r.analysis_status || r.status) !== "COMPLETED");
    if (unanalyzed) {
      analyze(unanalyzed.id);
    } else {
      fileInputRef.current?.click();
    }
  }

  function toggleExpandFindings(id: string) {
    setExpandedReports((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleAnalysis(id: string) {
    setOpenAnalyses((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function formatBytes(bytes?: number) {
    if (!bytes) return "File";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  // Summary statistics
  const totalReports = reports.length;
  const analyzedCount = reports.filter((r) => (r.analysis_status || r.status) === "COMPLETED").length;

  return (
    <section className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-medical-600">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Encrypted Health Vault & Diagnostic Storage
          </div>
          <h1 className="page-title mt-1 text-slate-900 font-extrabold text-3xl">Medical Record Storage</h1>
          <p className="page-subtitle text-slate-500 text-sm mt-1 max-w-2xl">
            Your private medical archive to store, organize, and download all your lab reports, prescriptions, and scans — with optional on-demand AI clinical explanations.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-sm text-sm font-semibold transition-all hover:shadow-md"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Record to Vault
          </button>
          <button
            onClick={handleAnalyseAllClick}
            className="btn-secondary flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-sm text-sm font-semibold transition-all hover:shadow-md"
          >
            <svg className="h-4 w-4 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            Analyse Unprocessed
          </button>
        </div>
      </div>



      {/* Stats Quick Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 rounded-2xl flex items-center gap-4 border border-slate-100 bg-white/70 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{totalReports}</p>
            <p className="text-xs font-medium text-slate-500">Stored Health Records</p>
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl flex items-center gap-4 border border-slate-100 bg-white/70 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-emerald-700">{analyzedCount}</p>
            <p className="text-xs font-medium text-slate-500">Analysed by AI</p>
          </div>
        </div>

        <div className="glass-card p-4 rounded-2xl flex items-center gap-4 border border-slate-100 bg-white/70 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-indigo-700">Encrypted</p>
            <p className="text-xs font-medium text-slate-500">Vault Security Status</p>
          </div>
        </div>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const droppedFile = e.dataTransfer.files?.[0];
          if (droppedFile) void uploadFile(droppedFile);
        }}
        className={`glass-card relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 p-8 text-center ${
          isDragging
            ? "border-medical-500 bg-medical-50/80 scale-[1.01]"
            : "border-slate-200 bg-gradient-to-b from-white to-slate-50/60 hover:border-medical-400 hover:bg-medical-50/30"
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-medical-100 text-medical-600 transition-all duration-300 group-hover:scale-110 shadow-inner">
            {uploading ? (
              <svg className="h-8 w-8 animate-spin text-medical-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
              </svg>
            )}
          </div>
          <div>
            <p className="text-base font-semibold text-slate-800">
              {uploading ? "Saving document to vault..." : "Click or drag to save medical document in vault"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Safely stores <span className="font-semibold text-slate-700">PDF, JPG, or PNG</span> (Up to 10 MB) in your private health database
            </p>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">PDF</span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">JPG</span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">PNG</span>
          </div>
        </div>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>

      {/* Status message bar */}
      {message && (
        <div className="flex items-center justify-between rounded-2xl border border-medical-200 bg-medical-50/80 px-4 py-3 text-sm font-medium text-medical-800 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2.5">
            <svg className="h-5 w-5 flex-shrink-0 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage("")} className="text-xs text-medical-600 hover:text-medical-800 underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Reports List Header */}
      <div className="flex items-center justify-between pt-2">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          Your Health Document Vault
          <span className="text-xs font-normal text-slate-500">({reports.length} records stored)</span>
        </h2>
      </div>

      {/* Reports List */}
      <div className="space-y-6">
        {reports.length ? (
          reports.map((r) => {
            const a = Array.isArray(r.report_analyses) ? r.report_analyses[0] : r.report_analyses;
            const fileName = r.file_name || r.filename || "Medical Report";
            const isCompleted = (r.analysis_status || r.status) === "COMPLETED";
            const isAnalyzingThis = analyzingId === r.id;
            const severity = a?.overall_severity || a?.severity || "LOW";
            const normalFindings = Array.isArray(a?.normal_findings) ? a.normal_findings : [];
            const abnormalFindings = Array.isArray(a?.abnormal_findings) ? a.abnormal_findings : [];
            const isExpanded = expandedReports[r.id] ?? false;
            const isAnalysisOpen = openAnalyses[r.id] ?? false;

            const displayNormal = isExpanded ? normalFindings : normalFindings.slice(0, 8);
            const hasMoreNormal = normalFindings.length > 8;

            return (
              <article
                key={r.id}
                className="glass-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300"
              >
                {/* Top Card Bar */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    {/* Format Icon */}
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm border border-blue-100">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                      </svg>
                    </div>

                    <div className="space-y-0.5">
                      <h3 className="font-bold text-slate-900 text-base">{fileName}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                          <svg className="h-3 w-3 text-blue-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                          </svg>
                          Stored in Vault
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            isCompleted
                              ? "bg-emerald-100/80 text-emerald-700 border border-emerald-200"
                              : "bg-amber-100/80 text-amber-700 border border-amber-200"
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${isCompleted ? "bg-emerald-500" : "bg-amber-500 animate-ping"}`} />
                          {isCompleted ? "Analysed" : "Pending Analysis"}
                        </span>

                        {isCompleted && a && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              severity === "CRITICAL" || severity === "HIGH" || severity === "EMERGENCY"
                                ? "bg-red-100 text-red-700 border border-red-200"
                                : severity === "MODERATE"
                                ? "bg-amber-100 text-amber-700 border border-amber-200"
                                : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {severity}
                          </span>
                        )}

                        {abnormalFindings.length > 0 && (
                          <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200/60">
                            {abnormalFindings.length} flag{abnormalFindings.length > 1 ? "s" : ""}
                          </span>
                        )}

                        <span>•</span>
                        <span>{formatBytes(r.file_size_bytes)}</span>
                        <span>•</span>
                        <span>{new Date(r.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Group */}
                  <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                    {/* View / Download Stored File Button */}
                    <button
                      onClick={() => handleDownload(r.id)}
                      title="View or download stored original medical file"
                      className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 hover:text-blue-600 shadow-2xs"
                    >
                      <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                      </svg>
                      <span>View Original File</span>
                    </button>

                    {a && (
                      <button
                        onClick={() => toggleAnalysis(r.id)}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all duration-200 ${
                          isAnalysisOpen
                            ? "bg-medical-50 text-medical-700 border-medical-300 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-medical-600"
                        }`}
                      >
                        <svg className="h-4 w-4 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25" />
                        </svg>
                        <span>{isAnalysisOpen ? "Hide Analysis" : "View Analysis"}</span>
                        <svg
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${isAnalysisOpen ? "rotate-180" : ""}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                        </svg>
                      </button>
                    )}

                    {!isCompleted && (
                      <button
                        className="btn-primary flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm"
                        onClick={() => analyze(r.id)}
                        disabled={isAnalyzingThis}
                      >
                        {isAnalyzingThis ? (
                          <>
                            <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                            </svg>
                            Analyse
                          </>
                        )}
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => setDeletingReport(r)}
                      title="Delete Report"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Structured AI Analysis Section - Collapsible Dropdown */}
                {a && isAnalysisOpen && (
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-6 animate-fade-in">
                    {/* Header Bar: Severity Badge & Model info */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50/80 p-4 border border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">
                          Overall Assessment:
                        </span>
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold shadow-sm ${
                            severity === "CRITICAL" || severity === "HIGH" || severity === "EMERGENCY"
                              ? "bg-red-500 text-white shadow-red-200"
                              : severity === "MODERATE"
                              ? "bg-amber-500 text-white shadow-amber-200"
                              : "bg-emerald-500 text-white shadow-emerald-200"
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                          {severity} SEVERITY
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                        <span>Model: {a.analysis_model || "Gemini Flash"}</span>
                      </div>
                    </div>

                    {/* Executive Clinical Summary */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                        <svg className="h-4 w-4 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25" />
                        </svg>
                        Clinical Overview & Summary
                      </h4>
                      <div className="rounded-2xl border border-slate-200/70 bg-gradient-to-br from-slate-50/50 to-white p-4 text-sm leading-relaxed text-slate-700 shadow-inner">
                        {a.summary}
                      </div>
                    </div>

                    {/* Split Grid: Needs Discussion vs Normal Findings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Flagged / Needs Discussion */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                            <svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                            </svg>
                            Flagged / Needs Discussion ({abnormalFindings.length})
                          </h4>
                        </div>

                        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 min-h-[140px]">
                          {abnormalFindings.length > 0 ? (
                            <div className="space-y-2">
                              {abnormalFindings.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-2 rounded-xl bg-white p-3 text-xs font-medium text-amber-900 border border-amber-200/70 shadow-sm">
                                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-[10px]">!</span>
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center py-6 text-center text-xs text-amber-700/80">
                              <svg className="h-6 w-6 text-amber-500/60 mb-1" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                              </svg>
                              No critical abnormal flags detected in this report.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Normal Findings */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                            <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                            </svg>
                            Normal Findings ({normalFindings.length})
                          </h4>
                          {hasMoreNormal && (
                            <button
                              onClick={() => toggleExpandFindings(r.id)}
                              className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
                            >
                              {isExpanded ? "Collapse" : `Show all (${normalFindings.length})`}
                            </button>
                          )}
                        </div>

                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 min-h-[140px]">
                          {normalFindings.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {displayNormal.map((item, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3 py-1.5 text-xs font-medium text-emerald-900 shadow-2xs"
                                >
                                  <svg className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                  </svg>
                                  {item}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center py-6 text-center text-xs text-emerald-700/80">
                              No normal parameters parsed.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actionable Next Steps */}
                    <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/70 to-indigo-50/50 p-4 shadow-sm">
                      <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-900">
                        <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                        </svg>
                        Recommended Next Steps
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed font-medium text-blue-800">
                        {a.recommendation}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        ) : (
          <div className="glass-card flex flex-col items-center justify-center rounded-3xl border border-slate-200 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 shadow-inner">
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <p className="mt-4 text-base font-bold text-slate-700">No medical reports uploaded yet</p>
            <p className="mt-1 text-xs text-slate-500 max-w-sm">
              Upload your first lab report or diagnostic document above to get structured AI insights.
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-card w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Delete Medical Report?</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete &quot;<span className="font-semibold text-slate-800">{deletingReport.file_name || deletingReport.filename}</span>&quot;?
              This will remove the file from secure storage and clear all associated AI analysis findings.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setDeletingReport(null)}
                disabled={isDeleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700 transition-colors"
              >
                {isDeleting ? "Deleting..." : "Delete Report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
