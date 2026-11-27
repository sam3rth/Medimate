"use client";

import Link from "next/link";
import { useEffect, useState, useRef, useCallback } from "react";
import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";
import { DoctorSummaryModal } from "@/components/medical/DoctorSummaryModal";

/* ── Animated Counter Hook ────────────────────────────────────── */
function useAnimatedCounter(target: number, duration = 800) {
  const [count, setCount] = useState(0);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [target, duration]);

  return count;
}

/* ── Health Tips ──────────────────────────────────────────────── */
const HEALTH_TIPS = [
  {
    icon: "💧",
    title: "Stay Hydrated",
    text: "Drinking 8 glasses of water daily supports kidney function, cognitive clarity, and optimal cellular metabolism.",
  },
  {
    icon: "🧘",
    title: "Mindful Breathing",
    text: "Practice 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s. It activates your parasympathetic nervous system.",
  },
  {
    icon: "🌙",
    title: "Restorative Sleep",
    text: "Aim for 7–9 hours of sleep. Keeping your room cool (18–20°C) improves deep REM recovery cycles.",
  },
  {
    icon: "🏃",
    title: "Daily Movement",
    text: "Just 30 minutes of brisk walking daily reduces cardiovascular risk factors by up to 35%.",
  },
  {
    icon: "🥗",
    title: "Balanced Nutrition",
    text: "Prioritize whole fiber, lean proteins, and colorful vegetables to stabilize blood glucose levels.",
  },
];

/* ── Dashboard Alert Type ─────────────────────────────────────── */
type SeverityAlertItem = {
  id: string;
  alert_severity?: string;
  severity?: string;
  alert_message?: string;
  message?: string;
  acknowledged_by_user?: boolean;
  acknowledged?: boolean;
};

export default function DashboardPage() {
  const [alerts, setAlerts] = useState<SeverityAlertItem[]>([]);
  const [reports, setReports] = useState<{ id: string; file_name?: string; filename?: string; created_at: string; status?: string; analysis_status?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTip, setCurrentTip] = useState(0);
  const [profileStats, setProfileStats] = useState({ meds: 0, allergies: 0, conditions: 0 });
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/alerts").then((r) => r.json()).catch(() => ({ alerts: [] })),
      fetch("/api/reports").then((r) => r.json()).catch(() => ({ reports: [] })),
      fetch("/api/profile/medications").then((r) => r.json()).catch(() => ({ medications: [] })),
      fetch("/api/profile/allergies").then((r) => r.json()).catch(() => ({ allergies: [] })),
      fetch("/api/profile/conditions").then((r) => r.json()).catch(() => ({ conditions: [] })),
    ])
      .then(([a, r, m, al, c]) => {
        setAlerts(a.alerts ?? []);
        setReports(r.reports ?? []);
        setProfileStats({
          meds: (m.medications ?? []).length,
          allergies: (al.allergies ?? []).length,
          conditions: (c.conditions ?? []).length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Health tips rotator
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % HEALTH_TIPS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const acknowledge = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}/acknowledge`, { method: "POST" });
      void load();
    } catch (e) {
      console.error("Failed to acknowledge alert:", e);
    }
  };

  // Filter out acknowledged alerts using proper column names
  const activeAlerts = alerts.filter(
    (a) => !Boolean(a.acknowledged_by_user ?? a.acknowledged)
  );

  const reportCount = useAnimatedCounter(reports.length);
  const alertCount = useAnimatedCounter(activeAlerts.length);

  // Profile completeness calculation
  const totalProfileItems = profileStats.meds + profileStats.allergies + profileStats.conditions;
  const completeness = Math.min(Math.round((totalProfileItems / 8) * 100), 100);

  const tip = HEALTH_TIPS[currentTip];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* ─── Hero Header ────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-medical-500 via-teal-600 to-cyan-700 p-8 sm:p-10 text-white shadow-xl">
        {/* Background decorative glow */}
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md border border-white/20">
              <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
              AI-Powered Health Companion
            </div>
            <h1 className="text-3xl font-extrabold sm:text-4xl tracking-tight">
              Welcome back to <span className="text-teal-200">Medimate</span>
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-teal-50/90 leading-relaxed font-normal">
              Your health history, diagnostic report explanations, and safety guidance — organized in one secure workspace.
            </p>
          </div>

          {/* Doctor Summary PDF Export Button */}
          <button
            onClick={() => setSummaryModalOpen(true)}
            className="self-start md:self-center inline-flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-teal-800 shadow-lg hover:bg-teal-50 hover:shadow-xl transition-all duration-300 active:scale-95 group"
          >
            <svg className="h-5 w-5 text-teal-600 transition-transform group-hover:-translate-y-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
            Export Doctor Briefing (PDF)
          </button>
        </div>
      </section>

      {/* ─── Active Critical Alerts Banner ─────────────────────── */}
      {activeAlerts.map((a) => {
        const severity = (a.alert_severity || a.severity || "HIGH").toUpperCase();
        const msg = a.alert_message || a.message || "Medical notification requires your review.";
        const isEmergency = severity === "EMERGENCY";

        return (
          <div
            key={a.id}
            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border p-5 shadow-sm transition-all animate-scale-in ${
              isEmergency
                ? "border-red-300 bg-red-50 text-red-900"
                : "border-amber-300 bg-amber-50 text-amber-900"
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm ${
                  isEmergency ? "bg-red-600" : "bg-amber-600"
                }`}
              >
                !
              </div>
              <div>
                <p className="font-extrabold text-sm uppercase tracking-wider flex items-center gap-2">
                  <span>{severity} SAFETY ALERT</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90 max-w-3xl">
                  {msg}
                </p>
              </div>
            </div>

            <button
              onClick={() => acknowledge(a.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold shadow-xs transition-all hover:shadow-sm ${
                isEmergency
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-amber-600 text-white hover:bg-amber-700"
              }`}
            >
              Acknowledge & Dismiss
            </button>
          </div>
        );
      })}

      {/* ─── 4 Quick Metric & Action Cards Grid ─────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Reports Metric Card */}
        <Link
          href="/reports"
          className="glass-card group p-5 rounded-3xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-transform group-hover:scale-110">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
              Upload & View →
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-slate-900">{loading ? "—" : reportCount}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Medical Reports Uploaded</p>
          </div>
        </Link>

        {/* Active Alerts Card */}
        <Link
          href="/timeline"
          className="glass-card group p-5 rounded-3xl border border-slate-200/80 bg-white hover:border-amber-300 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition-transform group-hover:scale-110">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
              </svg>
            </div>
            <span className={`text-xs font-semibold rounded-full px-2.5 py-0.5 ${alertCount > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
              {alertCount > 0 ? "Action Required" : "Normal"}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-extrabold text-slate-900">{loading ? "—" : alertCount}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Active Safety Alerts</p>
          </div>
        </Link>

        {/* Symptom Checker Card */}
        <Link
          href="/symptoms"
          className="glass-card group p-5 rounded-3xl border border-slate-200/80 bg-white hover:border-rose-300 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition-transform group-hover:scale-110">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-rose-600 group-hover:translate-x-0.5 transition-transform">
              Check →
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xl font-extrabold text-slate-900">Symptom Checker</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">AI-guided triage & advice</p>
          </div>
        </Link>

        {/* Profile Completeness Card */}
        <Link
          href="/profile"
          className="glass-card group p-5 rounded-3xl border border-slate-200/80 bg-white hover:border-emerald-300 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-transform group-hover:scale-110">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              {completeness}% Complete
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xl font-extrabold text-slate-900">
              {profileStats.meds + profileStats.allergies + profileStats.conditions} Items
            </p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Meds, Allergies & Conditions</p>
          </div>
        </Link>
      </div>

      {/* ─── Main Workspace Grid: Timeline & Tips ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column: Recent Activity Feed (3/5) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <svg className="h-5 w-5 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              Recent Activity Feed
            </h2>
            <Link href="/reports" className="text-xs font-semibold text-medical-600 hover:text-medical-800">
              View All Reports →
            </Link>
          </div>

          <div className="glass-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4 animate-pulse">
                    <div className="h-10 w-10 rounded-xl bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 rounded bg-slate-100" />
                      <div className="h-3 w-2/3 rounded bg-slate-50" />
                    </div>
                  </div>
                ))}
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25" />
                  </svg>
                </div>
                <p className="text-sm font-bold text-slate-700">No medical reports uploaded yet</p>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Upload your lab results or diagnostic documents to receive instant AI interpretations.
                </p>
                <Link
                  href="/reports"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-medical-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-medical-700 transition-colors"
                >
                  Upload First Report
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.slice(0, 4).map((r) => {
                  const name = r.file_name || r.filename || "Medical Report";
                  const isCompleted = (r.analysis_status || r.status) === "COMPLETED";

                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:bg-slate-50 hover:border-slate-200"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 font-semibold">
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Uploaded on {new Date(r.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isCompleted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {isCompleted ? "Analysed" : "Pending"}
                        </span>
                        <Link
                          href="/reports"
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Health Tips & Emergency Access (2/5) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Health Tip Rotator */}
          <div className="glass-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-medical-600 flex items-center gap-1.5">
                <span>💡 Daily Wellness Insight</span>
              </span>
              <div className="flex gap-1">
                {HEALTH_TIPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentTip(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentTip ? "w-5 bg-medical-600" : "w-1.5 bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-start gap-4 pt-1">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-medical-50 text-2xl shadow-inner">
                {tip.icon}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900">{tip.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{tip.text}</p>
              </div>
            </div>
          </div>

          {/* Emergency Callout Card */}
          <div className="rounded-3xl border border-red-200 bg-gradient-to-br from-red-50 to-rose-50/50 p-6 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-600 text-white font-bold shadow-sm">
                🚨
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-red-900">Medical Emergency?</h4>
                <p className="text-xs text-red-700 leading-relaxed">
                  For immediate severe medical distress in India, call emergency services:
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <a
                    href="tel:112"
                    className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-red-700 transition-colors"
                  >
                    Call 112 (National)
                  </a>
                  <a
                    href="tel:108"
                    className="inline-flex items-center gap-1 rounded-xl bg-white border border-red-200 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 transition-colors"
                  >
                    Call 108 (Ambulance)
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Medical Disclaimer ───────────────────────────────────── */}
      <MedicalDisclaimer />

      {/* Doctor Summary Modal */}
      <DoctorSummaryModal isOpen={summaryModalOpen} onClose={() => setSummaryModalOpen(false)} />
    </div>
  );
}
