import { NextResponse } from "next/server";

export interface ApiErrorBody {
  error: string;
  code: string;
  status: number;
  timestamp: string;
  path?: string;
}

export function apiError(error: string, code: string, status: number, path?: string) {
  return NextResponse.json<ApiErrorBody>(
    {
      error,
      code,
      status,
      timestamp: new Date().toISOString(),
      path
    },
    { status }
  );
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}
