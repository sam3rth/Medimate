import Link from "next/link";
import { MedicalDisclaimer } from "@/components/medical/MedicalDisclaimer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-50 via-white to-medical-50/20">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-medical-100/40 blur-3xl" />
          <div className="absolute -left-24 top-1/2 h-72 w-72 rounded-full bg-teal-100/30 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-sky-100/30 blur-3xl" />
        </div>

        <nav className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-medical-500 to-medical-600 shadow-md">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900">Medimate</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:text-medical-600"
              href="/login"
            >
              Sign in
            </Link>
            <Link
              className="btn-primary text-sm"
              href="/signup"
            >
              Get started
            </Link>
          </div>
        </nav>

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 pb-20 pt-16 text-center sm:pt-24">
          <div className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-medical-200 bg-medical-50 px-4 py-1.5 text-sm font-medium text-medical-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
            Safety-first health companion
          </div>

          <h1 className="animate-slide-up mt-6 max-w-4xl text-5xl font-bold leading-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Your intelligent{" "}
            <span className="gradient-text">medical</span>{" "}
            companion
          </h1>

          <p className="animate-slide-up-delay mt-6 max-w-2xl text-lg leading-relaxed text-slate-500 opacity-0 sm:text-xl">
            Secure medical context, AI-powered report analysis, and symptom guidance
            with deterministic safety checks — all in your private health workspace.
          </p>

          <div className="animate-slide-up-delay-2 mt-10 flex flex-wrap items-center justify-center gap-4 opacity-0">
            <Link className="btn-primary px-8 py-3.5 text-base" href="/signup">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
              </svg>
              Create free account
            </Link>
            <Link className="btn-secondary px-8 py-3.5 text-base" href="/login">
              Sign in to workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            }
            title="Report Analysis"
            description="Upload medical reports and receive AI-powered explanations that highlight key findings, with normal and abnormal values clearly marked."
            gradient="from-blue-500 to-cyan-500"
          />
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            }
            title="Symptom Checker"
            description="Describe your symptoms and receive safety-first guidance. Emergency conditions are detected by deterministic rules before any AI analysis."
            gradient="from-rose-500 to-pink-500"
          />
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              </svg>
            }
            title="Private & Secure"
            description="Your health data stays in your private workspace. End-to-end encrypted storage with no third-party data sharing."
            gradient="from-medical-500 to-emerald-500"
          />
        </div>
      </section>

      {/* Stats / Trust Section */}
      <section className="border-y border-surface-200 bg-white/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:grid-cols-3">
          <StatItem value="Safety-First" label="Emergency rules checked before AI" />
          <StatItem value="Private" label="Your data never leaves your workspace" />
          <StatItem value="AI-Powered" label="Gemini-based medical report analysis" />
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-6 py-12">
        <MedicalDisclaimer />
        <div className="mt-8 flex items-center justify-between text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-medical-100">
              <svg className="h-3.5 w-3.5 text-medical-600" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <span className="font-medium text-slate-500">Medimate</span>
          </div>
          <p>Not a substitute for professional medical advice.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  gradient,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}) {
  return (
    <div className="glass-card-hover group p-7">
      <div
        className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-sm transition-transform duration-300 group-hover:scale-110`}
      >
        {icon}
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold text-medical-600">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}
