import { apiError } from "@/lib/api-response";
import { authenticateApiKey } from "@/lib/api-auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await authenticateApiKey(request);
  if (!auth) return apiError("invalid_api_key", "API key tidak valid atau sudah dicabut. Periksa Authorization Bearer.", 401);
  const limit = await enforceRateLimit(auth.id);
  if (limit.response) return limit.response;
  return apiError("provider_not_configured", "Refund dinonaktifkan sampai integrasi provider dan verifikasi refund aktif. Tidak ada refund yang dibuat.", 503, { "X-RateLimit-Remaining": String(limit.remaining) });
}
