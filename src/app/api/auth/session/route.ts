import { apiError, apiSuccess } from "@/lib/api/responses";
import { getRequestAccessToken } from "@/lib/auth/session";
import { createSupabaseRouteClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const path = "/api/auth/session";
  const accessToken = getRequestAccessToken(request);

  if (!accessToken) {
    return apiSuccess({ authenticated: false, user: null });
  }

  const supabase = createSupabaseRouteClient(accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    return apiError("Session is invalid or expired.", "UNAUTHORIZED", 401, path);
  }

  return apiSuccess({
    authenticated: true,
    user: {
      id: data.user.id,
      email: data.user.email
    }
  });
}
