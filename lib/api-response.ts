import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export function apiSuccess<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json({ data, error: null, request_id: `req_${randomUUID().replaceAll("-", "")}` }, { status, headers });
}

export function apiError(code: string, message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({
    data: null,
    error: { code, message, doc_url: "/docs#errors" },
    request_id: `req_${randomUUID().replaceAll("-", "")}`,
  }, { status, headers });
}
