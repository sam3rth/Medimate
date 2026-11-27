import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { allergyCreateSchema } from "@/lib/validators/profile";
import { createAllergy, listAllergies } from "@/services/database/profile";

export async function GET(request: Request) {
  const path = "/api/profile/allergies";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const allergies = await listAllergies(auth.supabase, auth.user.id);
    return apiSuccess({ allergies });
  } catch {
    return apiError("Unable to load allergies.", "ALLERGIES_LOAD_FAILED", 500, path);
  }
}

export async function POST(request: Request) {
  const path = "/api/profile/allergies";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const input = allergyCreateSchema.parse(await request.json());
    const allergy = await createAllergy(auth.supabase, auth.user.id, input);
    return apiSuccess({ allergy }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    return apiError("Unable to create allergy.", "ALLERGY_CREATE_FAILED", 500, path);
  }
}
