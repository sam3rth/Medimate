import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";

const nextActions = [
  "Complete profile and medical context",
  "Add medications, allergies, and chronic conditions",
  "Upload medical reports for safe AI analysis",
  "Start symptom checks with rule-first escalation"
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase text-cyan-300">Phase 2 foundation</p>
        <h1 className="text-3xl font-semibold">Your Medimate workspace</h1>
        <p className="max-w-2xl text-slate-300">
          The protected app shell is active. From here we can add profile, reports, symptoms, alerts, and timeline
          modules without reworking the routing foundation.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {nextActions.map((action) => (
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-4" key={action}>
            <p className="text-sm text-slate-300">{action}</p>
          </div>
        ))}
      </section>

      <MedicalDisclaimer />
    </div>
  );
}
