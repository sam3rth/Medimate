import type { Session } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

export const ACCESS_TOKEN_COOKIE = "medimate-access-token";
export const REFRESH_TOKEN_COOKIE = "medimate-refresh-token";

function shouldUseSecureCookies(request?: Request): boolean {
  if (request) {
    const forwardedProto = request.headers.get("x-forwarded-proto");
    if (forwardedProto) {
      return forwardedProto.split(",")[0].trim() === "https";
    }
    return request.url.startsWith("https://");
  }
  return process.env.VERCEL === "1";
}

function getBaseCookieOptions(request?: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: shouldUseSecureCookies(request),
    path: "/"
  };
}

export function setAuthCookies(response: NextResponse, session: Session, request?: Request) {
  const cookieOptions = getBaseCookieOptions(request);

  response.cookies.set(ACCESS_TOKEN_COOKIE, session.access_token, {
    ...cookieOptions,
    maxAge: session.expires_in
  });

  response.cookies.set(REFRESH_TOKEN_COOKIE, session.refresh_token, {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}

export function clearAuthCookies(response: NextResponse, request?: Request) {
  const cookieOptions = getBaseCookieOptions(request);

  response.cookies.set(ACCESS_TOKEN_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0
  });

  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0
  });

  return response;
}

export async function getServerAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export function getRequestAccessToken(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(new RegExp(`(?:^|; )${ACCESS_TOKEN_COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}
