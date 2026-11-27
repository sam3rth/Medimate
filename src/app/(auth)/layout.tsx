import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerAccessToken } from "@/lib/auth/session";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export default async function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  const accessToken = await getServerAccessToken();

  if (accessToken) {
    const supabase = createSupabaseRouteClient(accessToken);
    const { data, error } = await supabase.auth.getUser(accessToken).catch(() => ({
      data: { user: null },
      error: new Error("Auth check failed")
    }));
    if (!error && data.user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-surface-50 via-white to-medical-50/30 px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl border border-surface-200/80 bg-white shadow-glass-lg lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left branded panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-medical-600 via-medical-500 to-teal-400 p-12 text-white lg:flex">
          {/* Decorative floating shapes */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 animate-float" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-white/10 animate-float-delay" />
            <div className="absolute right-24 bottom-32 h-32 w-32 rounded-full bg-white/5 animate-float-delay-2" />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </div>
              <p className="text-sm font-bold uppercase tracking-[0.24em]">Medimate</p>
            </div>
            <h1 className="mt-8 max-w-md text-4xl font-bold leading-tight xl:text-5xl">
              Health support, built around safety.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-white/75">
              Organize your health context, understand reports, and receive cautious guidance when you need it.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/20 bg-white/10 p-5 text-sm leading-6 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-white/90" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              </svg>
              <p className="font-bold">Safety comes first</p>
            </div>
            <p className="mt-1 text-white/70">
              Emergency symptoms are checked by deterministic rules before any AI response.
            </p>
          </div>
        </section>

        {/* Right form panel */}
        <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
          {children}
        </section>
      </div>
    </main>
  );
}
