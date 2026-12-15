import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Harga dan paket" };

const plans = [
  { name: "Developer", detail: "Evaluasi API dan pengembangan integrasi.", action: "Mulai test", href: "/signup" },
  { name: "Growth", detail: "Operasional bisnis dengan kebutuhan monitoring.", action: "Diskusikan kebutuhan", href: "/contact" },
  { name: "Enterprise", detail: "Kebutuhan volume, SLA, dan rekonsiliasi khusus.", action: "Hubungi tim", href: "/contact" },
];
const rows = [
  ["Lingkungan test", "Termasuk", "Termasuk", "Termasuk"],
  ["API key test", "Termasuk", "Termasuk", "Termasuk"],
  ["API key live", "—", "Setelah persetujuan", "Setelah persetujuan"],
  ["Dokumentasi API", "Termasuk", "Termasuk", "Termasuk"],
  ["QRIS", "Uji integrasi", "Sesuai provider", "Sesuai provider"],
  ["Virtual account", "Uji integrasi", "Sesuai provider", "Sesuai provider"],
  ["Kartu", "Uji integrasi", "Sesuai provider", "Sesuai provider"],
  ["E-wallet", "Uji integrasi", "Sesuai provider", "Sesuai provider"],
  ["Webhook", "Uji integrasi", "Termasuk", "Termasuk"],
  ["Monitoring", "Dasar", "Operasional", "Disesuaikan"],
  ["SLA dan rekonsiliasi", "—", "Sesuai kontrak", "Dibahas khusus"],
];
const faqs = [
  ["Apakah ada biaya untuk lingkungan test?", "Lingkungan test ditujukan untuk evaluasi integrasi. Tidak ada perpindahan dana."],
  ["Berapa biaya per transaksi?", "Tarif transaksi belum dipublikasikan. Nilainya bergantung pada metode, provider, dan perjanjian komersial."],
  ["Apakah API key live langsung tersedia?", "Tidak. Akses live memerlukan verifikasi bisnis dan persetujuan operasional."],
  ["Apakah semua metode tersedia?", "Ketersediaan QRIS, kartu, virtual account, dan e-wallet mengikuti integrasi provider yang aktif."],
  ["Bagaimana cara membahas paket Enterprise?", "Gunakan halaman kontak untuk menyampaikan volume, metode pembayaran, dan kebutuhan operasional."],
];

export default function PricingPage() {
  return <main id="main"><section className="page-hero"><div className="container-shell"><div className="eyebrow">COMMERCIALS / PRICING</div><h1 className="display-2" style={{ maxWidth: 850, marginTop: 24 }}>Paket mengikuti tahap operasional.</h1><p style={{ marginTop: 20 }}>Biaya transaksi final belum tersedia. Tabel ini menjelaskan cakupan layanan, bukan tarif yang sudah berlaku.</p></div></section><section className="content-section"><div className="container-shell"><div className="pricing-grid light-pricing">{plans.map(plan=><article className="pricing-card" key={plan.name}><div className="eyebrow">{plan.name.toUpperCase()}</div><h2>{plan.detail}</h2><Link href={plan.href} className="text-link">{plan.action}<ArrowUpRight size={14}/></Link></article>)}</div><h2 className="display-2" style={{ fontSize: "2.7rem", marginTop: 90 }}>Perbandingan cakupan.</h2><div className="comparison-wrap"><table className="comparison-table"><thead><tr><th>Fitur</th><th>Developer</th><th>Growth</th><th>Enterprise</th></tr></thead><tbody>{rows.map(row=><tr key={row[0]}>{row.map((cell,i)=>i===0?<th scope="row" key={i}>{cell}</th>:<td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><h2 className="display-2" style={{ fontSize: "2.7rem", marginTop: 90 }}>Pertanyaan umum.</h2><div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section></main>;
}
