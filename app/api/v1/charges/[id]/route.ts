import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { charges } from "@/db/schema";
import { apiError, apiSuccess } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  const { id } = await params;
  const [charge] = await db.select().from(charges).where(and(eq(charges.id, id), eq(charges.userId, auth.userId))).limit(1);
  if (!charge) return apiError("resource_not_found", "Charge tidak ditemukan. Periksa ID dan kepemilikan akun.", 404);
  return apiSuccess(charge, 200, { "X-RateLimit-Remaining": String(limit.remaining) });
}
