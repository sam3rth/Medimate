"use client";

import { FormEvent, useEffect, useState } from "react";
import { DoctorSummaryModal } from "@/components/medical/DoctorSummaryModal";
import { generatePatientPortfolioPdf } from "@/services/pdf/patientPortfolioPdf";
import type { Profile, Medication, Allergy, ChronicCondition } from "@/types/profile";

export default function ProfilePage() {
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [conditions, setConditions] = useState<ChronicCondition[]>([]);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const load = async () => {
    try {
      const [pRes, mRes, aRes, cRes] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/profile/medications"),
        fetch("/api/profile/allergies"),
        fetch("/api/profile/conditions"),
      ]);

      if (pRes.ok) {
        const pData = await pRes.json();
        setProfile(pData.profile ?? null);
      }
      if (mRes.ok) {
        const mData = await mRes.json();
        setMeds(mData.medications ?? []);
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        setAllergies(aData.allergies ?? []);
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        setConditions(cData.conditions ?? []);
      }
    } catch (err) {
      console.error("Failed to load profile context:", err);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    setMessage("");
    const f = new FormData(e.currentTarget);
    const body = {
      fullName: f.get("fullName"),
      age: Number(f.get("age")) || null,
      gender: f.get("gender") || null,
      bloodGroup: f.get("bloodGroup") || null,
      weightKg: Number(f.get("weightKg")) || null,
      heightCm: Number(f.get("heightCm")) || null,
      emergencyContactName: f.get("contactName") || null,
      emergencyContactPhone: f.get("contactPhone") || null,
    };

    try {
      const r = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (r.ok) {
        setMessage("Medical profile saved successfully.");
        void load();
      } else {
        setMessage("Could not save profile.");
      }
    } catch {
      setMessage("Failed to save profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function add(e: FormEvent<HTMLFormElement>, endpoint: string) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(f);
    const r = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (r.ok) {
      e.currentTarget.reset();
      void load();
    } else {
      setMessage("Could not save item.");
    }
  }

  function handleDownloadPortfolio() {
    generatePatientPortfolioPdf({
      profile,
      medications: meds,
      allergies,
      conditions,
    });
  }

  // Calculate BMI
  let bmiValue: string | null = null;
  let bmiCategory: string = "";
  if (profile?.weightKg && profile?.heightCm) {
    const heightM = profile.heightCm / 100;
    const bmi = profile.weightKg / (heightM * heightM);
    bmiValue = bmi.toFixed(1);
    if (bmi < 18.5) bmiCategory = "Underweight";
    else if (bmi < 25) bmiCategory = "Healthy Weight";
    else if (bmi < 30) bmiCategory = "Overweight";
    else bmiCategory = "Obese";
  }

  return (
    <section className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-medical-600">
            <span className="flex h-2 w-2 rounded-full bg-medical-500" />
            Digital Health Passport
          </div>
          <h1 className="page-title mt-1 text-slate-900 font-extrabold text-3xl">Medical Profile & Portfolio</h1>
          <p className="page-subtitle text-slate-500 text-sm mt-1">
            Keep your clinical context updated for safety checks and generate your downloadable Patient Health Portfolio.
          </p>
        </div>

        {/* PDF Export Actions */}
        <div className="flex flex-wrap items-center gap-3 self-start">
          <button
            type="button"
            onClick={handleDownloadPortfolio}
            className="btn-primary flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all hover:shadow-lg"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download Medical Portfolio (PDF)
          </button>
          <button
            type="button"
            onClick={() => setSummaryOpen(true)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition-colors"
          >
            Doctor Briefing
          </button>
        </div>
      </div>

      <DoctorSummaryModal isOpen={summaryOpen} onClose={() => setSummaryOpen(false)} />

      {/* ─── DIGITAL PATIENT HEALTH PORTFOLIO CARD PREVIEW ─── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-medical-600 via-teal-700 to-cyan-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-black backdrop-blur-md border border-white/20 shadow-inner">
                {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : "P"}
              </div>
              <div>
                <span className="inline-block rounded-full bg-teal-400/20 px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-teal-200 uppercase">
                  VERIFIED HEALTH ID
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight mt-0.5">
                  {profile?.fullName || "Patient Health Record"}
                </h2>
                <p className="text-xs text-teal-100/90 font-medium">
                  {profile?.age ? `${profile.age} Yrs` : "Age N/A"} • {profile?.gender ? profile.gender.toUpperCase() : "Gender N/A"}
                </p>
              </div>
            </div>

            {/* Blood Group Badge */}
            {profile?.bloodGroup && (
              <div className="flex items-center gap-2 rounded-2xl bg-red-600/90 px-4 py-2 text-white shadow-lg border border-red-400/30 self-start sm:self-auto">
                <span className="text-xs font-bold uppercase tracking-wider">BLOOD TYPE:</span>
                <span className="text-xl font-black">{profile.bloodGroup}</span>
              </div>
            )}
          </div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-md border border-white/10">
              <p className="text-[11px] font-semibold text-teal-200 uppercase">Weight</p>
              <p className="text-lg font-bold text-white mt-0.5">{profile?.weightKg ? `${profile.weightKg} kg` : "—"}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-md border border-white/10">
              <p className="text-[11px] font-semibold text-teal-200 uppercase">Height</p>
              <p className="text-lg font-bold text-white mt-0.5">{profile?.heightCm ? `${profile.heightCm} cm` : "—"}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-md border border-white/10">
              <p className="text-[11px] font-semibold text-teal-200 uppercase">BMI Score</p>
              <p className="text-lg font-bold text-white mt-0.5">
                {bmiValue ? `${bmiValue}` : "—"}
                {bmiCategory && <span className="text-xs font-normal text-teal-200 ml-1.5">({bmiCategory})</span>}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-md border border-white/10">
              <p className="text-[11px] font-semibold text-teal-200 uppercase">Emergency Contact</p>
              <p className="text-xs font-bold text-white mt-1 truncate">
                {profile?.emergencyContactName || "Not set"}
              </p>
              <p className="text-[11px] text-teal-200 truncate">{profile?.emergencyContactPhone || ""}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Profile Input Form ─── */}
      <form key={profile?.updatedAt ?? "empty"} onSubmit={saveProfile} className="glass-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-medical-100 text-medical-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">Personal Vitals & Information</h2>
            <p className="text-xs text-slate-500">Provide basic measurements for accurate BMI and clinical context</p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Full Name</span>
            <input className="input-field mt-1.5" name="fullName" defaultValue={profile?.fullName || ""} required placeholder="e.g. Samarth Tyagi" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Age</span>
            <input className="input-field mt-1.5" name="age" type="number" min="0" max="130" defaultValue={profile?.age ?? ""} placeholder="e.g. 28" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Gender</span>
            <select className="input-field mt-1.5" name="gender" defaultValue={profile?.gender || ""}>
              <option value="">Select Gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Blood Group</span>
            <input className="input-field mt-1.5" name="bloodGroup" defaultValue={profile?.bloodGroup || ""} placeholder="e.g. O+, A+, B-, AB+" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Weight (kg)</span>
            <input className="input-field mt-1.5" name="weightKg" type="number" step="0.1" defaultValue={profile?.weightKg ?? ""} placeholder="e.g. 72.5" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Height (cm)</span>
            <input className="input-field mt-1.5" name="heightCm" type="number" step="0.1" defaultValue={profile?.heightCm ?? ""} placeholder="e.g. 175" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Emergency Contact Name</span>
            <input className="input-field mt-1.5" name="contactName" defaultValue={profile?.emergencyContactName || ""} placeholder="e.g. Dr. Sharma / Family" />
          </label>

          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Emergency Contact Phone</span>
            <input className="input-field mt-1.5" name="contactPhone" defaultValue={profile?.emergencyContactPhone || ""} placeholder="e.g. +91 98765 43210" />
          </label>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="btn-primary mt-6 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl shadow-sm text-xs font-bold"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          {savingProfile ? "Saving Profile..." : "Save Medical Profile"}
        </button>
      </form>

      {/* Message Banner */}
      {message && (
        <div className="flex items-center gap-2 rounded-2xl border border-medical-200 bg-medical-50 px-4 py-3 text-sm font-medium text-medical-800 shadow-sm animate-fade-in">
          <svg className="h-4 w-4 flex-shrink-0 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
          </svg>
          {message}
        </div>
      )}

      {/* Managers Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Medications */}
        <Manager
          title="Medications"
          subtitle="Active prescriptions & dosage"
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m20.893 13.393-1.135-1.135a2.252 2.252 0 0 1-.421-.585l-1.08-2.16a.414.414 0 0 0-.663-.107.827.827 0 0 1-.812.21l-1.273-.363a.89.89 0 0 0-.738 1.595l.587.39c.59.395.674 1.23.172 1.732l-.2.2c-.212.212-.33.498-.33.796v.41c0 .409-.11.809-.32 1.158l-1.315 2.191a2.11 2.11 0 0 1-1.81 1.025 1.055 1.055 0 0 1-1.055-1.055v-1.172c0-.92-.56-1.747-1.414-2.089l-.655-.261a2.25 2.25 0 0 1-1.383-2.46l.007-.042a2.25 2.25 0 0 1 .29-.787l.09-.15a2.25 2.25 0 0 1 2.37-1.048l1.178.236a1.125 1.125 0 0 0 1.302-.795l.208-.73a1.125 1.125 0 0 0-.578-1.315l-.665-.332-.091.091a2.25 2.25 0 0 1-1.591.659h-.18c-.249 0-.487.1-.662.274a.931.931 0 0 1-1.458-1.137l1.411-2.353a2.25 2.25 0 0 0 .286-.76m11.928 9.869A9 9 0 0 0 8.965 3.525m11.928 9.868A9 9 0 1 1 8.965 3.525" />
            </svg>
          }
          iconGradient="from-blue-500 to-cyan-500"
          items={meds.map(m => ({ id: m.id, name: m.medicationName, detail: [m.dosage, m.frequency].filter(Boolean).join(" • ") }))}
          onSubmit={(e) => add(e, "/api/profile/medications")}
          fields={
            <>
              <input className="input-field text-xs" name="medicationName" placeholder="Medication name (e.g. Paracetamol)" required />
              <input className="input-field text-xs" name="dosage" placeholder="Dosage (e.g. 500mg)" />
              <input className="input-field text-xs" name="frequency" placeholder="Frequency (e.g. Once daily after food)" />
            </>
          }
        />

        {/* Allergies */}
        <Manager
          title="Allergies"
          subtitle="Sensitivities & contraindications"
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
          }
          iconGradient="from-amber-500 to-orange-500"
          items={allergies.map(a => ({ id: a.id, name: a.allergen, tag: a.severity, detail: a.reaction || undefined }))}
          onSubmit={(e) => add(e, "/api/profile/allergies")}
          fields={
            <>
              <input className="input-field text-xs" name="allergen" placeholder="Allergen (e.g. Penicillin, Peanuts)" required />
              <select className="input-field text-xs" name="severity">
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
              <input className="input-field text-xs" name="reaction" placeholder="Reaction description" />
            </>
          }
        />

        {/* Chronic Conditions */}
        <Manager
          title="Conditions"
          subtitle="Documented medical history"
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75" />
            </svg>
          }
          iconGradient="from-medical-500 to-emerald-500"
          items={conditions.map(c => ({ id: c.id, name: c.conditionName, detail: c.diagnosedAt ? `Dx: ${c.diagnosedAt}` : "" }))}
          onSubmit={(e) => add(e, "/api/profile/conditions")}
          fields={
            <>
              <input className="input-field text-xs" name="conditionName" placeholder="Condition (e.g. Asthma, Hypertension)" required />
              <input className="input-field text-xs" name="diagnosedAt" type="date" />
            </>
          }
        />
      </div>
    </section>
  );
}

function Manager({
  title,
  subtitle,
  icon,
  iconGradient,
  items,
  onSubmit,
  fields,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconGradient: string;
  items: { id: string; name: string; tag?: string; detail?: string }[];
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  fields: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${iconGradient} text-white shadow-sm`}>
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-sm">{title}</h3>
          <p className="text-[11px] text-slate-400 font-medium">{subtitle}</p>
        </div>
      </div>

      <div className="mt-4 min-h-[4rem] space-y-2">
        {items.length ? (
          items.map((i) => (
            <div key={i.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 border border-slate-100 text-xs font-medium text-slate-800">
              <span>{i.name}</span>
              <div className="flex items-center gap-2">
                {i.tag && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      i.tag === "severe"
                        ? "bg-red-100 text-red-700"
                        : i.tag === "moderate"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {i.tag}
                  </span>
                )}
                {i.detail && <span className="text-[11px] text-slate-400">{i.detail}</span>}
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center py-4 text-xs text-slate-400 italic">
            No entries added yet
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-2 border-t border-slate-100 pt-4">
        {fields}
        <button className="btn-secondary w-full text-xs font-bold py-2 mt-1">
          + Add {title.slice(0, -1)}
        </button>
      </form>
    </div>
  );
}
