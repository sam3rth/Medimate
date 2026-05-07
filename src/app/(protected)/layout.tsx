import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { getServerAccessToken } from "@/lib/auth/session";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export default async function ProtectedLayout({ children }: Readonly<{ children: ReactNode }>) {
  const accessToken = await getServerAccessToken();

  if (!accessToken) {
    redirect("/login");
  }

  const supabase = createSupabaseRouteClient(accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link className="text-lg font-semibold text-cyan-200" href="/dashboard">
            Medimate
          </Link>
          <nav className="flex items-center gap-3 text-sm text-slate-300">
            <Link className="hover:text-cyan-200" href="/dashboard">
              Dashboard
            </Link>
            <Link className="hover:text-cyan-200" href="/profile">
              Profile
            </Link>
            <Link className="hover:text-cyan-200" href="/reports">
              Reports
            </Link>
            <Link className="hover:text-cyan-200" href="/symptoms">
              Symptoms
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
