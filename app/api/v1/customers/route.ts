import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { createCustomerSchema } from "@/lib/validators";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const rows = await db.select().from(customers).where(eq(customers.userId, auth.userId)).orderBy(desc(customers.createdAt)).limit(100);
  return apiSuccess({ object: "list", data: rows }, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
}

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const body = await request.json().catch(() => null);
  const parsed = createCustomerSchema.safeParse(body);
  if (!parsed.success) return apiError("invalid_request", "Body customer tidak valid. Periksa email, name, phone, dan metadata.", 400);
  const [existing] = await db.select().from(customers).where(and(eq(customers.userId, auth.userId), eq(customers.email, parsed.data.email))).limit(1);
  if (existing) return apiError("customer_exists", "Email customer sudah terdaftar. Gunakan customer yang sudah ada.", 409);
  const [created] = await db.insert(customers).values({
    id: `cus_${randomUUID().replaceAll("-", "").slice(0, 24)}`,
    userId: auth.userId,
    ...parsed.data,
  }).returning();
  return apiSuccess(created, 201, { "X-RateLimit-Remaining": String(limit.remaining) });
}
