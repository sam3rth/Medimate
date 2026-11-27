import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { setAuthCookies } from "@/lib/auth/session";
import { serverEnv } from "@/lib/serverEnv";
import { loginSchema } from "@/lib/validators/auth";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const path = "/api/auth/login";

  try {
    if (
      serverEnv.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder.supabase.co") ||
      serverEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY === "placeholder"
    ) {
      return apiError(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (or Vercel).",
        "SUPABASE_NOT_CONFIGURED",
        500,
        path
      );
    }

    const body = loginSchema.parse(await request.json());
    const supabase = createSupabaseRouteClient();
    const { data, error } = await supabase.auth.signInWithPassword(body);

    if (error || !data.session) {
      return apiError(error?.message || "Invalid email or password.", "INVALID_CREDENTIALS", 401, path);
    }

    const response = apiSuccess({
      user: {
        id: data.user.id,
        email: data.user.email
      }
    });

    return setAuthCookies(response, data.session, request);
  } catch (error) {
    console.error("Login API Failure:", error);
    if (error instanceof z.ZodError) {
      return apiError("Invalid email or password format (password must be at least 8 characters).", "VALIDATION_ERROR", 400, path);
    }

    const causeCode =
      error && typeof error === "object" && "cause" in error && error.cause && typeof error.cause === "object" && "code" in error.cause
        ? String((error.cause as { code?: unknown }).code ?? "")
        : "";
    const errorMsg = error instanceof Error ? error.message : String(error);
    if (errorMsg.includes("fetch failed") || errorMsg.includes("ENOTFOUND") || causeCode === "ENOTFOUND") {
      return apiError(
        `Unable to reach Supabase host (${serverEnv.NEXT_PUBLIC_SUPABASE_URL}). Verify the project exists and is active, and update NEXT_PUBLIC_SUPABASE_URL.`,
        "SUPABASE_CONNECTION_ERROR",
        500,
        path
      );
    }

    return apiError("Unable to log in safely.", "LOGIN_FAILED", 500, path);
  }
}
