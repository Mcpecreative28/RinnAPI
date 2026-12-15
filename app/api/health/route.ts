import { sql } from "drizzle-orm";
import { db } from "@/db";
import { apiSuccess, apiError } from "@/lib/api-response";

export const runtime = "nodejs";
export async function GET() {
  const started = performance.now();
  try {
    await db.execute(sql`select 1`);
    return apiSuccess({ status: "ok", database: "connected", latency_ms: Math.round(performance.now() - started) });
  } catch {
    return apiError("database_unavailable", "Database tidak dapat dijangkau. Periksa DATABASE_URL dan koneksi Neon.", 503);
  }
}
