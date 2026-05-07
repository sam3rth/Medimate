import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerAccessToken } from "@/lib/auth/session";

export default async function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  const accessToken = await getServerAccessToken();

  if (accessToken) {
    redirect("/dashboard");
  }

  return <main className="flex min-h-screen items-center justify-center px-6 py-10">{children}</main>;
}
