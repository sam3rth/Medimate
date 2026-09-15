"use client";
import { FormEvent, useState } from "react";
import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";

export default function SymptomsPage() {
  const [result, setResult] = useState<{
    severity: string;
    message: string;
    requiresImmediate: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const symptoms = String(new FormData(e.currentTarget).get("symptoms") ?? "");
    const r = await fetch("/api/symptoms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symptoms }),
    });
    const b = await r.json();
    setResult(
      r.ok
        ? b.result
        : { severity: "Error", message: b.error ?? "Unable to check symptoms.", requiresImmediate: false }
    );
    setBusy(false);
  }

  return (
    <section className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <p className="section-label">Symptoms</p>
        <h1 className="page-title mt-1">Symptom Checker</h1>
        <p className="page-subtitle">
          Emergency rules are checked before AI. For an emergency, call your local emergency number now.
        </p>
      </div>

      {/* Symptom Form */}
      <form onSubmit={submit} className="glass-card space-y-5 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 text-white">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Describe your symptoms</h2>
            <p className="text-sm text-slate-500">Be as specific as possible for safer guidance</p>
          </div>
        </div>

        <label className="block">
          <textarea
            className="input-field min-h-36 resize-y"
            name="symptoms"
            minLength={3}
            required
            placeholder="Include when symptoms began, their intensity, and whether they are worsening…"
          />
        </label>

        <button className="btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Checking safely…
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              Check symptoms
            </>
          )}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div
          className={`rounded-2xl border p-6 ${
            result.severity === "EMERGENCY"
              ? "animate-pulse-soft border-red-200 bg-red-50"
              : result.severity === "HIGH"
              ? "border-amber-200 bg-amber-50"
              : result.severity === "Error"
              ? "border-red-200 bg-red-50"
              : "border-surface-200 bg-white shadow-card"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                result.severity === "EMERGENCY"
                  ? "bg-red-100 text-red-600"
                  : result.severity === "HIGH"
                  ? "bg-amber-100 text-amber-600"
                  : result.severity === "Error"
                  ? "bg-red-100 text-red-600"
                  : "bg-emerald-100 text-emerald-600"
              }`}
            >
              {result.severity === "EMERGENCY" || result.severity === "Error" ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
              ) : result.severity === "HIGH" ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              )}
            </div>
            <div>
              <p
                className={`font-bold ${
                  result.severity === "EMERGENCY"
                    ? "text-red-800"
                    : result.severity === "HIGH"
                    ? "text-amber-800"
                    : result.severity === "Error"
                    ? "text-red-800"
                    : "text-slate-900"
                }`}
              >
                {result.severity}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {result.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </section>
  );
}
