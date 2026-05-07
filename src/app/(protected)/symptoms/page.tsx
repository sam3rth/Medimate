import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";

export default function SymptomsPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <p className="text-sm font-medium uppercase text-cyan-300">Symptoms</p>
        <h1 className="text-3xl font-semibold">Symptom checker</h1>
        <p className="max-w-2xl text-slate-300">
          The API safety path already exists. The chat interface and persisted sessions will be built on top of it.
        </p>
      </div>
      <MedicalDisclaimer />
    </section>
  );
}
