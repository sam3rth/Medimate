import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { medicationCreateSchema } from "@/lib/validators/profile";
import { createMedication, listMedications } from "@/services/database/profile";

export async function GET(request: Request) {
  const path = "/api/profile/medications";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const medications = await listMedications(auth.supabase, auth.user.id);
    return apiSuccess({ medications });
  } catch {
    return apiError("Unable to load medications.", "MEDICATIONS_LOAD_FAILED", 500, path);
  }
}

export async function POST(request: Request) {
  const path = "/api/profile/medications";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const input = medicationCreateSchema.parse(await request.json());
    const medication = await createMedication(auth.supabase, auth.user.id, input);
    return apiSuccess({ medication }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    return apiError("Unable to create medication.", "MEDICATION_CREATE_FAILED", 500, path);
  }
}
