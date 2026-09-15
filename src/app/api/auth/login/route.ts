import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { setAuthCookies } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validators/auth";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const path = "/api/auth/login";

  try {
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

    return setAuthCookies(response, data.session);
  } catch (error) {
    console.error("Login API Failure:", error);
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    const errorMsg = error instanceof Error ? error.message : String(error);
    if (errorMsg.includes("fetch failed") || errorMsg.includes("ENOTFOUND")) {
      return apiError(
        "Unable to reach Supabase authentication server. Please check your Vercel Environment Variables (NEXT_PUBLIC_SUPABASE_URL).",
        "SUPABASE_CONNECTION_ERROR",
        500,
        path
      );
    }

    return apiError("Unable to log in safely.", "LOGIN_FAILED", 500, path);
  }
}
