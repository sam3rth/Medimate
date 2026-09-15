import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { setAuthCookies } from "@/lib/auth/session";
import { signupSchema } from "@/lib/validators/auth";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const path = "/api/auth/signup";

  try {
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

    return data.session ? setAuthCookies(response, data.session) : response;
  } catch (error) {
    console.error("Signup API Failure:", error);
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

    return apiError("Unable to sign up safely.", "SIGNUP_FAILED", 500, path);
  }
}
