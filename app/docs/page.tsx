import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const topics = [
  ["intro", "01", "Pengenalan", "Konsep dasar dan alur integrasi."],
  ["auth", "02", "Autentikasi", "API key dan lingkungan test."],
  ["errors", "03", "Error handling", "Kode error dan strategi retry."],
  ["charges", "04", "Charges", "Membuat dan membaca charge."],
  ["webhooks", "05", "Webhooks", "Event, signature, dan delivery."],
] as const;

export default function DocsPage() {
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">DOCUMENTATION / GUIDES</div><h1 className="display-2" style={{ maxWidth: 850, marginTop: 24 }}>Dokumentasi integrasi RinnAPI.</h1><p style={{ marginTop: 20 }}>Pelajari kontrak API, autentikasi, dan siklus transaksi. Contoh endpoint akan dapat dicoba setelah backend tersedia.</p></div></section><section className="content-section"><div className="container-shell"><div className="simple-list">{topics.map(([slug, n, title, desc]) => <Link key={slug} href={`/docs/${slug}`}><span className="eyebrow">{n} / GUIDE</span><span style={{ flex: 1, marginLeft: 25 }}>{title}<small style={{ display: "block", color: "var(--color-ink-soft)", marginTop: 4 }}>{desc}</small></span><ArrowUpRight size={17}/></Link>)}</div></div></section></main>;
}
