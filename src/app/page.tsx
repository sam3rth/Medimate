import Link from "next/link";
import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center gap-6 px-6 py-10">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase text-cyan-300">Safety-first health companion</p>
        <h1 className="text-4xl font-bold">Medimate</h1>
        <p className="max-w-2xl text-slate-300">
          Secure medical context, report understanding, and symptom guidance with deterministic safety checks before AI.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link className="rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950" href="/signup">
          Create account
        </Link>
        <Link className="rounded-md border border-slate-700 px-4 py-2 font-semibold text-slate-100" href="/login">
          Sign in
        </Link>
      </div>
      <MedicalDisclaimer />
    </main>
  );
}
