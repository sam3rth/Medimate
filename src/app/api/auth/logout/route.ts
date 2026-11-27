import { apiSuccess } from "@/lib/api/responses";
import { clearAuthCookies } from "@/lib/auth/session";

export async function POST(request: Request) {
  const response = apiSuccess({ ok: true });
  return clearAuthCookies(response, request);
}
