import { and, desc, eq, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { charges } from "@/db/schema";
import { listChargesSchema } from "@/lib/validators";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  return apiError("provider_not_configured", "Belum ada payment provider aktif. Charge tidak dibuat dan tidak ada dana yang diproses.", 503, { "X-RateLimit-Remaining": String(limit.remaining) });
}

export async function GET(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const url = new URL(request.url);
  const parsed = listChargesSchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return apiError("invalid_request", "Query tidak valid. limit harus 1–100 dan status harus dikenal.", 400);
  const filters = [eq(charges.userId, auth.userId)];
  if (parsed.data.status) filters.push(eq(charges.status, parsed.data.status));
  if (parsed.data.starting_after) {
    const [cursor] = await db.select({ createdAt: charges.createdAt }).from(charges).where(and(eq(charges.id, parsed.data.starting_after), eq(charges.userId, auth.userId))).limit(1);
    if (!cursor) return apiError("invalid_request", "starting_after tidak ditemukan untuk akun ini. Gunakan ID charge yang valid.", 400);
    filters.push(or(lt(charges.createdAt, cursor.createdAt), and(eq(charges.createdAt, cursor.createdAt), lt(charges.id, parsed.data.starting_after)))!);
  }
  const rows = await db.select().from(charges).where(and(...filters)).orderBy(desc(charges.createdAt), desc(charges.id)).limit(parsed.data.limit + 1);
  const hasMore = rows.length > parsed.data.limit;
  const data = rows.slice(0, parsed.data.limit);
  return apiSuccess({ object: "list", data, has_more: hasMore, next_cursor: hasMore ? data.at(-1)?.id ?? null : null }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
}
