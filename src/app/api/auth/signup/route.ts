import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { setAuthCookies } from "@/lib/auth/session";
import { serverEnv } from "@/lib/serverEnv";
import { signupSchema } from "@/lib/validators/auth";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const path = "/api/auth/signup";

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

    const { email, password, fullName } = signupSchema.parse(await request.json());
    const supabase = createSupabaseRouteClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        }
      }
    });

    if (error || !data.user) {
      return apiError(error?.message ?? "Unable to create account.", "SIGNUP_FAILED", 400, path);
    }

    const response = apiSuccess(
      {
        user: {
          id: data.user.id,
          email: data.user.email
        },
        requiresEmailConfirmation: !data.session
      },
      201
    );

    return data.session ? setAuthCookies(response, data.session, request) : response;
  } catch (error) {
    console.error("Signup API Failure:", error);
    if (error instanceof z.ZodError) {
      return apiError("Invalid signup details (check name, email, and min. 8-character password).", "VALIDATION_ERROR", 400, path);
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

    return apiError("Unable to sign up safely.", "SIGNUP_FAILED", 500, path);
  }
}
