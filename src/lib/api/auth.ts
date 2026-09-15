import { apiError } from "@/lib/api/responses";
import { getRequestAccessToken } from "@/lib/auth/session";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export async function requireAuthenticatedUser(request: Request, path: string) {
  const accessToken = getRequestAccessToken(request);

  if (!accessToken) {
    return {
      error: apiError("Authentication is required.", "UNAUTHORIZED", 401, path)
    };
  }

  const supabase = createSupabaseRouteClient(accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    return {
      error: apiError("Session is invalid or expired.", "UNAUTHORIZED", 401, path)
    };
  }

  return {
    supabase,
    user: data.user
  };
}
