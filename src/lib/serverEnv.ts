export const serverEnv = {
  get NEXT_PUBLIC_SUPABASE_URL() {
    return process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  },
  get NEXT_PUBLIC_SUPABASE_ANON_KEY() {
    return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";
  },
  get SUPABASE_SERVICE_KEY() {
    return process.env.SUPABASE_SERVICE_KEY || "placeholder";
  },
  get GEMINI_API_KEY() {
    return process.env.GEMINI_API_KEY || "";
  }
};
