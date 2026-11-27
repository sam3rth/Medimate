import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api/responses";
import { requireAuthenticatedUser } from "@/lib/api/auth";
import { conditionCreateSchema } from "@/lib/validators/profile";
import { createCondition, listConditions } from "@/services/database/profile";

export async function GET(request: Request) {
  const path = "/api/profile/conditions";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const conditions = await listConditions(auth.supabase, auth.user.id);
    return apiSuccess({ conditions });
  } catch {
    return apiError("Unable to load chronic conditions.", "CONDITIONS_LOAD_FAILED", 500, path);
  }
}

export async function POST(request: Request) {
  const path = "/api/profile/conditions";
  const auth = await requireAuthenticatedUser(request, path);

  if ("error" in auth) {
    return auth.error;
  }

  try {
    const input = conditionCreateSchema.parse(await request.json());
    const condition = await createCondition(auth.supabase, auth.user.id, input);
    return apiSuccess({ condition }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError("Invalid request payload.", "VALIDATION_ERROR", 400, path);
    }

    return apiError("Unable to create chronic condition.", "CONDITION_CREATE_FAILED", 500, path);
  }
}
