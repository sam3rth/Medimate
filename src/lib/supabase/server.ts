import { createClient, SupabaseClient } from "@supabase/supabase-js";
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

let _adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin() {
  if (!_adminClient) {
    _adminClient = createClient(serverEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv.SUPABASE_SERVICE_KEY);
  }
  return _adminClient;
}

export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop: string | symbol) {
    const client = getSupabaseAdmin();
    const value = (client as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? value.bind(client) : value;
  }
});
