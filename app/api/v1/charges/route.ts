import { createHash, randomUUID } from "node:crypto";
import { and, desc, eq, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { charges, customers } from "@/db/schema";
import { createChargeSchema, listChargesSchema } from "@/lib/validators";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const idempotencyKey = request.headers.get("idempotency-key");
  if (!idempotencyKey || idempotencyKey.length > 255) return apiError("invalid_request", "Header Idempotency-Key wajib diisi dengan nilai maksimal 255 karakter.", 400);
  const body = await request.json().catch(() => null);
  const parsed = createChargeSchema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Body tidak valid. Periksa amount, currency, method, dan metadata.", 400);
  if (parsed.data.customer_id) {
    const [customer] = await db.select({ id: customers.id }).from(customers).where(and(eq(customers.id, parsed.data.customer_id), eq(customers.userId, auth.userId))).limit(1);
    if (!customer) return apiError("invalid_request", "customer_id tidak ditemukan pada akun ini. Gunakan customer milik workspace yang sama.", 400);
  }
  const bodyHash = createHash("sha256").update(JSON.stringify(parsed.data)).digest("hex");
  const [existing] = await db.select().from(charges).where(and(eq(charges.userId, auth.userId), eq(charges.idempotencyKey, idempotencyKey))).limit(1);
  if (existing) {
    const existingHash = createHash("sha256").update(JSON.stringify({ amount: existing.amount, currency: existing.currency, method: existing.method, customer_id: existing.customerId ?? undefined, metadata: existing.metadata })).digest("hex");
    if (existingHash !== bodyHash) return apiError("idempotency_conflict", "Idempotency-Key sudah digunakan untuk payload berbeda. Gunakan key baru.", 409);
    return apiSuccess({ id: existing.id, amount: existing.amount, currency: existing.currency, method: existing.method, status: existing.status, qr_url: existing.qrUrl, created_at: existing.createdAt }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
  }
  // Fail closed until a real provider adapter is configured; never create a fake pending payment.
  return apiError("provider_not_configured", "Belum ada payment provider aktif. Charge tidak dibuat dan tidak ada dana yang diproses.", 503);
  const id = `ch_${randomUUID().replaceAll("-", "").slice(0, 24)}`;
  const [created] = await db.insert(charges).values({
    id, userId: auth.userId, customerId: parsed.data.customer_id ?? null,
    amount: parsed.data.amount, currency: parsed.data.currency, method: parsed.data.method,
    status: "pending", idempotencyKey, metadata: parsed.data.metadata,
  }).returning();
  return apiSuccess({ id: created.id, amount: created.amount, currency: created.currency, method: created.method, status: created.status, qr_url: created.qrUrl, created_at: created.createdAt }, 201, { "X-RateLimit-Remaining": String(limit.remaining) });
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
