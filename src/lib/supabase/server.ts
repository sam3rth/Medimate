import { createClient } from "@supabase/supabase-js";
import { serverEnv } from "@/lib/serverEnv";

export function createSupabaseRouteClient(accessToken?: string) {
  return createClient(serverEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      : undefined
  });
}

export const supabaseAdmin = createClient(serverEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv.SUPABASE_SERVICE_KEY);
