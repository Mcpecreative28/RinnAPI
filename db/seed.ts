import { randomUUID } from "node:crypto";
import { db } from "./index";
import { apiKeys, changelogEntries, charges, customers, incidents, statusChecks, statusComponents, users } from "./schema";

const demoUserId = "rinnapi_seed_workspace";
const now = new Date();
const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);

async function seed() {
  await db.insert(users).values({ id: demoUserId, name: "RinnAPI Demo Workspace", email: "demo-seed@rinnapi.local", emailVerified: true }).onConflictDoNothing();
  const customerRows = Array.from({ length: 12 }, (_, i) => ({
    id: `cus_seed_${String(i + 1).padStart(3, "0")}`,
    userId: demoUserId,
    email: `customer${i + 1}@example.test`,
    name: ["Nadia Putri", "Arif Rahman", "Dimas Pratama", "Sari Utami"][i % 4],
    phone: `+62812${String(10000000 + i * 27191).slice(0, 8)}`,
    metadata: { source: "development_seed" },
  }));
  await db.insert(customers).values(customerRows).onConflictDoNothing();

  const methods = ["qris", "va", "ewallet", "card"] as const;
  const chargesRows = Array.from({ length: 240 }, (_, i) => {
    const age = Math.floor((i / 240) * 90);
    const roll = (i * 37) % 100;
    const status = roll < 88 ? "succeeded" : roll < 95 ? "pending" : "failed";
    const createdAt = new Date(ago(age).getTime() + (i % 24) * 3_600_000);
    return {
      id: `ch_seed_${String(i + 1).padStart(4, "0")}`,
      userId: demoUserId,
      customerId: customerRows[i % customerRows.length].id,
      amount: [25000, 45000, 75000, 125000, 250000, 500000][i % 6],
      currency: "IDR",
      method: methods[i % methods.length],
      status,
      idempotencyKey: `seed_order_${i + 1}`,
      qrUrl: null,
      metadata: { source: "development_seed" },
      createdAt,
      paidAt: status === "succeeded" ? new Date(createdAt.getTime() + 90_000) : null,
    };
  });
  await db.insert(charges).values(chargesRows).onConflictDoNothing();

  const components = [
    ["api", "Payment API", "Penerimaan dan pemrosesan request API."],
    ["dashboard", "Dashboard", "Akses workspace dan data transaksi."],
    ["webhooks", "Webhook delivery", "Pengiriman event ke endpoint merchant."],
    ["database", "Database", "Penyimpanan data transaksi dan akun."],
  ] as const;
  await db.insert(statusComponents).values(components.map(([key, name, description]) => ({ key, name, description }))).onConflictDoNothing();
  const checks = components.flatMap(([componentKey]) => Array.from({ length: 90 }, (_, dayIndex) => {
    const degraded = componentKey === "webhooks" && dayIndex === 41;
    return {
      componentKey,
      day: ago(89 - dayIndex).toISOString().slice(0, 10),
      uptime: degraded ? "98.40" : "100.00",
      state: degraded ? "degraded" as const : "ok" as const,
    };
  }));
  await db.insert(statusChecks).values(checks).onConflictDoNothing();

  await db.insert(incidents).values([
    { id: "inc_seed_001", componentKey: "webhooks", title: "Keterlambatan pengiriman event (simulasi)", startedAt: ago(49), resolvedAt: ago(48), summary: "Insiden contoh untuk pengembangan halaman status. Bukan catatan gangguan produksi." },
    { id: "inc_seed_002", componentKey: "api", title: "Pemeliharaan API (simulasi)", startedAt: ago(67), resolvedAt: ago(67), summary: "Entri simulasi untuk memvalidasi tampilan riwayat insiden." },
    { id: "inc_seed_003", componentKey: "database", title: "Pemeriksaan koneksi database (simulasi)", startedAt: ago(81), resolvedAt: ago(81), summary: "Entri simulasi untuk pengembangan. Tidak merepresentasikan SLA." },
  ]).onConflictDoNothing();

  await db.insert(changelogEntries).values([
    { version: "0.1.0", releasedAt: ago(0), title: "RinnAPI foundation", tag: "foundation", body: [{ type: "added", text: "Kerangka Next.js, sistem desain, dan identitas RinnAPI." }, { type: "added", text: "Schema database dan endpoint dasar untuk development." }] },
    ...Array.from({ length: 5 }, (_, i) => ({ version: `0.0.${5 - i}`, releasedAt: ago((i + 1) * 7), title: ["API contract draft", "Documentation structure", "Brand system", "Developer workspace plan", "Project initialization"][i], tag: "development", body: [{ type: "note", text: "Entri seed untuk lingkungan development." }] })),
  ]).onConflictDoNothing();

  console.log("Seed complete: 240 charges, 12 customers, 360 status checks, 3 sample incidents, 6 changelog entries.");
}

seed().catch((error) => { console.error(error); process.exitCode = 1; });
