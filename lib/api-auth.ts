import { createHash } from "node:crypto";
import { eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys } from "@/db/schema";

export async function authenticateApiKey(request: Request) {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(sk_(?:test|live)_[A-Za-z0-9_-]+)$/);
  if (!match) return null;
  const key = match[1];
  const hashedKey = createHash("sha256").update(key).digest("hex");
  const [record] = await db.select().from(apiKeys).where(eq(apiKeys.hashedKey, hashedKey)).limit(1);
  if (!record || record.revokedAt || !isNull(record.revokedAt)) return null;
  await db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, record.id));
  return { id: record.id, userId: record.userId, prefix: record.prefix };
}
