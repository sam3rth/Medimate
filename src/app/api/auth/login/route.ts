import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { setAuthCookies } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validators/auth";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const path = "/api/auth/login";

  try {
    const body = loginSchema.parse(await request.json());
    const supabase = createSupabaseRouteClient();
    const { data, error } = await supabase.auth.signInWithPassword(body);

    if (error || !data.session) {
      return apiError("Invalid email or password.", "INVALID_CREDENTIALS", 401, path);
    }

    const response = apiSuccess({
      user: {
        id: data.user.id,
        email: data.user.email
      }
    });

    return setAuthCookies(response, data.session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    return apiError("Unable to log in safely.", "LOGIN_FAILED", 500, path);
  }
}
