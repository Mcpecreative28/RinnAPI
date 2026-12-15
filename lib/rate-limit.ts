import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

export async function enforceRateLimit(apiKeyId: string) {
  const now = new Date(Math.floor(Date.now() / 1000) * 1000);
  const [row] = await db.insert(rateLimits).values({
    id: `rl_${randomUUID().replaceAll("-", "")}`,
    apiKeyId,
    windowStartedAt: now,
    requestCount: 1,
  }).onConflictDoUpdate({
    target: [rateLimits.apiKeyId, rateLimits.windowStartedAt],
    set: { requestCount: sql`${rateLimits.requestCount} + 1` },
  }).returning({ requestCount: rateLimits.requestCount });
  const remaining = Math.max(0, 1000 - (row?.requestCount ?? 1000));
  if ((row?.requestCount ?? 1001) > 1000) {
    return NextResponse.json({
      data: null,
      error: { code: "rate_limit_exceeded", message: "Batas 1000 request per detik tercapai. Tunggu satu detik sebelum mencoba kembali.", doc_url: "/docs#errors" },
      request_id: `req_${randomUUID().replaceAll("-", "")}`,
    }, { status: 429, headers: { "X-RateLimit-Remaining": "0", "Retry-After": "1" } });
  }
  return { headers: { "X-RateLimit-Remaining": String(remaining) } };
}
