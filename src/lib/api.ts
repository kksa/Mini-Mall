import { NextResponse } from "next/server";

export function ok<T>(data: T) {
  return NextResponse.json({ ok: true, data });
}

export function fail(message: string, status = 400, fieldErrors?: Record<string, string>) {
  return NextResponse.json(
    { ok: false, error: { message, ...(fieldErrors && { fieldErrors }) } },
    { status }
  );
}
