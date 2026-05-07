"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthMode = "login" | "signup";

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);

    const payload = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      ...(isSignup ? { fullName: String(formData.get("fullName") ?? "") } : {})
    };

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Something went wrong. Please try again.");
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form action={handleSubmit} className="w-full max-w-md rounded-lg border border-slate-800 bg-slate-900 p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">{isSignup ? "Create account" : "Welcome back"}</h1>
        <p className="text-sm text-slate-400">
          {isSignup ? "Start your private health companion workspace." : "Sign in to continue to Medimate."}
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {isSignup && (
          <label className="block">
            <span className="text-sm font-medium text-slate-200">Full name</span>
            <input
              className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
              name="fullName"
              required
              type="text"
            />
          </label>
        )}

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Email</span>
          <input
            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
            name="email"
            required
            type="email"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Password</span>
          <input
            className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-400"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-100">{error}</p>
      )}

      <button
        className="mt-6 w-full rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
