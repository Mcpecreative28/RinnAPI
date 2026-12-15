import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { changelogEntries } from "@/db/schema";

export const metadata: Metadata = { title: "Changelog" };
export const dynamic = "force-dynamic";

export default async function ChangelogPage() {
  let entries: (typeof changelogEntries.$inferSelect)[] = [];
  let available = true;
  try { entries = await db.select().from(changelogEntries).orderBy(desc(changelogEntries.releasedAt)).limit(50); }
  catch { available = false; }
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">RELEASES / CHANGELOG</div><h1 className="display-2" style={{ marginTop: 24 }}>Catatan perubahan.</h1><p style={{ marginTop: 20 }}>Setiap rilis dicatat bersama tanggal, versi, dan perubahan yang disertakan.</p></div></section><section className="content-section"><div className="container-shell">{!available ? <p>Changelog belum dapat dimuat. Periksa koneksi database.</p> : entries.length === 0 ? <p>Belum ada rilis yang tercatat.</p> : entries.map((entry) => <article className="changelog-entry" key={entry.version}><aside><strong>{entry.version}</strong><time>{entry.releasedAt.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</time><span>{entry.tag}</span></aside><div><h2>{entry.title}</h2>{entry.body.map((block, index) => <p key={index}><strong>{block.type}</strong> — {block.text}</p>)}</div></article>)}</div></section></main>;
}
