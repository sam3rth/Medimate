import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";

let _client: SupabaseClient | null = null;

export function getSupabaseClient() {
  if (!_client) {
    _client = createClient(
      publicEnv.NEXT_PUBLIC_SUPABASE_URL,
      publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }
  return _client;
}

export const supabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop: string | symbol) {
    const client = getSupabaseClient();
    const value = (client as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? value.bind(client) : value;
  }
});
