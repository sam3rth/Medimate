export const publicEnv = {
  get NEXT_PUBLIC_SUPABASE_URL() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
    return url.trim().replace(/\/+$/, "");
  },
  get NEXT_PUBLIC_SUPABASE_ANON_KEY() {
    return (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder").trim();
  }
};
