import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { UserNameTag } from "@/components/layout/UserNameTag";
import { getServerAccessToken } from "@/lib/auth/session";
import { createSupabaseRouteClient } from "@/lib/supabase/server";
import { getProfile } from "@/services/database/profile";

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

  const profile = await getProfile(supabase, data.user.id).catch(() => null);
  const fullName = profile?.fullName || data.user.user_metadata?.full_name || "";
  const email = data.user.email || "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-50 to-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-surface-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3.5">
          {/* Brand */}
          <Link className="flex items-center gap-2.5 transition-opacity hover:opacity-80" href="/dashboard">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-medical-500 to-medical-600 shadow-sm">
              <svg className="h-4.5 w-4.5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <span className="text-lg font-bold text-slate-900">Medimate</span>
          </Link>

          {/* Nav links & Right side user controls */}
          <div className="flex flex-wrap items-center gap-4">
            <nav className="flex items-center gap-1 text-sm">
              <NavLink href="/dashboard" icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
                </svg>
              }>Dashboard</NavLink>
              <NavLink href="/profile" icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
              }>Profile</NavLink>
              <NavLink href="/reports" icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              }>Reports</NavLink>
              <NavLink href="/symptoms" icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              }>Symptoms</NavLink>
              <NavLink href="/timeline" icon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              }>Timeline</NavLink>
            </nav>

            <div className="flex items-center gap-2.5 border-l border-surface-200 pl-3 sm:gap-3 sm:pl-4">
              <UserNameTag fullName={fullName} email={email} />
              <LogoutButton />
            </div>
          </div>
        </div>
        {/* Gradient accent line */}
        <div className="h-0.5 bg-gradient-to-r from-medical-400 via-teal-400 to-medical-300" />
      </header>

      <main className="mx-auto w-full max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-slate-500 transition-all duration-200 hover:bg-medical-50 hover:text-medical-700"
      href={href}
    >
      {icon}
      {children}
    </Link>
  );
}
