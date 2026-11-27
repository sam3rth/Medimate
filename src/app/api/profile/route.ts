import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { profileUpdateSchema } from "@/lib/validators/profile";
import { getProfile, upsertProfile } from "@/services/database/profile";

export async function GET(request: Request) {
  const path = "/api/profile";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const profile = await getProfile(auth.supabase, auth.user.id);
    return apiSuccess({ profile });
  } catch {
    return apiError("Unable to load profile.", "PROFILE_LOAD_FAILED", 500, path);
  }
}

export async function PUT(request: Request) {
  const path = "/api/profile";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const input = profileUpdateSchema.parse(await request.json());
    const profile = await upsertProfile(auth.supabase, auth.user.id, input);
    return apiSuccess({ profile });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    return apiError("Unable to update profile.", "PROFILE_UPDATE_FAILED", 500, path);
  }
}
