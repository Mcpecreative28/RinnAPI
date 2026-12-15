import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRight, ArrowUpRight, Code2, GitBranch, LockKeyhole, Network, QrCode, WalletCards } from "lucide-react";
import { db } from "@/db";
import { QuickstartTabs } from "@/components/quickstart-tabs";
import { EndpointExplorer } from "@/components/endpoint-explorer";
import { charges, changelogEntries, statusChecks } from "@/db/schema";

export const dynamic = "force-dynamic";

const features = [
  { n: "01", icon: QrCode, title: "QRIS dalam satu alur", body: "Terima pembayaran QRIS melalui satu pola integrasi dan lifecycle transaksi yang konsisten." },
  { n: "02", icon: WalletCards, title: "Metode pembayaran", body: "Rancang alur kartu, virtual account, dan e-wallet tanpa menyebarkan logika ke banyak tempat." },
  { n: "03", icon: GitBranch, title: "Idempotency", body: "Kunci idempotensi membantu mencegah charge ganda saat request dikirim ulang." },
  { n: "04", icon: Network, title: "Webhook terukur", body: "Terima event transaksi dengan signature, percobaan ulang, dan delivery log." },
  { n: "05", icon: Code2, title: "API yang terbaca", body: "Respons JSON konsisten, kode error stabil, dan referensi endpoint yang dapat dicoba." },
  { n: "06", icon: LockKeyhole, title: "Kontrol akses", body: "API key terpisah untuk test dan live, dengan hash di sisi penyimpanan." },
];

async function getOverview() {
  try {
    const [total] = await db.select({ value: count() }).from(charges);
    const [succeeded] = await db.select({ value: count() }).from(charges).where(eq(charges.status, "succeeded"));
    const [checks] = await db.select({ value: count() }).from(statusChecks);
    const latest = await db.select({ version: changelogEntries.version, title: changelogEntries.title }).from(changelogEntries).orderBy(desc(changelogEntries.releasedAt)).limit(3);
    return { total: total.value, success: total.value ? (succeeded.value / total.value) * 100 : 0, checks: checks.value, latest, connected: true };
  } catch {
    return { total: null, success: null, checks: null, latest: [], connected: false };
  }
}

export default async function HomePage() {
  const overview = await getOverview();
  return (
    <main id="main">
      <section className="hero">
        <div className="container-shell hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">PAYMENT INFRASTRUCTURE · INDONESIA</div>
            <h1 className="display-1" style={{ marginTop: 26 }}>Satu jalur untuk <span className="serif-italic">setiap</span> pembayaran.</h1>
            <p>Hubungkan QRIS, kartu, virtual account, dan e-wallet melalui satu Payment API. Integrasi dirancang untuk alur transaksi yang dapat ditelusuri.</p>
            <div className="hero-actions">
              <Link href="/signup" className="button button-dark">Ambil API key <ArrowUpRight size={16}/></Link>
              <Link href="/docs" className="text-link">Baca dokumentasi <ArrowRight size={15}/></Link>
            </div>
            <div className="eyebrow" style={{ marginTop: 54 }}>TEST MODE TERSEDIA · TANPA TRANSAKSI LIVE</div>
          </div>
          <div className="hero-terminal" aria-label="Contoh request API">
            <div className="terminal-top"><span>RINNAPI / REQUEST PREVIEW</span><span className="terminal-status">● TEST MODE</span></div>
            <div className="terminal-body">
              <div className="muted">POST /api/v1/charges</div>
              <div><span className="accent">Authorization:</span> Bearer sk_test_••••••••</div>
              <div><span className="accent">Content-Type:</span> application/json</div>
              <br/>
              <div className="muted">{"{"}</div>
              <div>&nbsp;&nbsp;&quot;amount&quot;: 125000,</div>
              <div>&nbsp;&nbsp;&quot;currency&quot;: &quot;IDR&quot;,</div>
              <div>&nbsp;&nbsp;&quot;method&quot;: &quot;qris&quot;</div>
              <div className="muted">{"}"}</div>
            </div>
            <div className="terminal-result"><span>RESPONSE / EXAMPLE</span><strong>201 CREATED</strong></div>
          </div>
        </div>
      </section>

      <section className="section-void">
        <div className="container-shell">
          <div className="section-head">
            <div><div className="eyebrow" style={{ color: "var(--color-on-void-soft)" }}>PLATFORM OVERVIEW</div><h2 className="display-2" style={{ marginTop: 20 }}>Satu integrasi.<br/>Banyak jalur transaksi.</h2></div>
            <p>{overview.connected ? "Angka dihitung dari database workspace dan data operasional yang tercatat." : "Database belum terhubung. Metrik akan muncul setelah Neon dikonfigurasi dan data tersedia."}</p>
          </div>
          <div className="metric-grid">
            <div className="metric"><strong>{overview.total === null ? "—" : overview.total.toLocaleString("id-ID")}</strong><span>Charge tercatat</span></div>
            <div className="metric"><strong>{overview.success === null ? "—" : `${overview.success.toFixed(1)}%`}</strong><span>Charge succeeded</span></div>
            <div className="metric"><strong>{overview.checks === null ? "—" : overview.checks.toLocaleString("id-ID")}</strong><span>Status checks tersimpan</span></div>
            <div className="metric"><strong>{overview.connected ? "LIVE DATA" : "OFFLINE"}</strong><span>Koneksi database</span></div>
          </div>
        </div>
      </section>

      <section className="section-paper">
        <div className="container-shell">
          <div className="section-head">
            <div><div className="eyebrow">CORE CAPABILITIES</div><h2 className="display-2" style={{ marginTop: 20 }}>Komponen yang<br/>bekerja bersama.</h2></div>
            <p>Setiap kemampuan punya peran dalam siklus pembayaran. Bukan kumpulan fitur yang berdiri sendiri.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => { const Icon = feature.icon; return <article className="feature" key={feature.n}><div className="feature-index">{feature.n} / CAPABILITY</div><Icon size={21} strokeWidth={1.5} style={{ marginTop: 25 }}/><h3>{feature.title}</h3><p>{feature.body}</p></article>; })}
          </div>
        </div>
      </section>

      <section className="section-paper" style={{ paddingTop: 0 }}>
        <div className="container-shell quickstart-grid">
          <div><div className="eyebrow">FIRST REQUEST</div><h2 className="display-2" style={{ marginTop: 18 }}>Mulai dengan satu request.</h2><p style={{ maxWidth: "48ch", color: "var(--color-ink-soft)", fontSize: 13 }}>Buat API key test, lalu kirim request charge dari backend milikmu. Secret tidak boleh ditaruh di browser publik.</p><Link href="/docs/intro" className="text-link">Buka quickstart <ArrowRight size={15}/></Link></div>
          <QuickstartTabs/>
        </div>
      </section>

      <section className="section-paper" style={{ paddingTop: 0 }}>
        <div className="container-shell">
          <div className="section-head"><div><div className="eyebrow">API PLAYGROUND</div><h2 className="display-2" style={{ marginTop: 18 }}>Coba endpoint secara langsung.</h2></div><p>Gunakan API key test untuk mengirim request ke backend RinnAPI pada domain ini.</p></div>
          <EndpointExplorer/>
        </div>
      </section>

      <section className="section-void">
        <div className="container-shell">
          <div className="section-head"><div><div className="eyebrow" style={{ color: "var(--color-on-void-soft)" }}>COMMERCIAL MODEL</div><h2 className="display-2" style={{ marginTop: 18 }}>Pilih tahap integrasi.</h2></div><p>Harga transaksi belum dipublikasikan. Paket di bawah menjelaskan cakupan layanan, bukan tarif final.</p></div>
          <div className="pricing-grid">
            {[["Developer","Evaluasi dan integrasi awal","Test API, dokumentasi, dan workspace developer"],["Growth","Operasional bisnis berkembang","Monitoring, webhook, dan dukungan integrasi"],["Enterprise","Kebutuhan operasional khusus","SLA, rekonsiliasi, dan pembahasan volume"]].map(([name,desc,detail])=><article className="pricing-card" key={name}><div className="eyebrow">{name.toUpperCase()}</div><h3>{desc}</h3><p>{detail}</p><Link href="/pricing" className="text-link">Lihat cakupan <ArrowRight size={14}/></Link></article>)}
          </div>
        </div>
      </section>

      <section className="section-paper">
        <div className="container-shell">
          <div className="section-head"><div><div className="eyebrow">LATEST RELEASES</div><h2 className="display-2" style={{ marginTop: 18 }}>Perubahan yang tercatat.</h2></div><Link href="/changelog" className="text-link">Semua changelog <ArrowRight size={14}/></Link></div>
          {overview.latest.length ? <div className="simple-list">{overview.latest.map(item=><Link key={item.version} href="/changelog"><span className="eyebrow">{item.version}</span><span style={{ flex: 1, marginLeft: 20 }}>{item.title}</span><ArrowUpRight size={15}/></Link>)}</div> : <p style={{ color: "var(--color-ink-soft)", fontSize: 13 }}>Belum ada rilis yang tersimpan. Jalankan seed development untuk memuat entri awal.</p>}
        </div>
      </section>
      <section className="section-paper" style={{ paddingTop: 0 }}><div className="container-shell"><div className="cta-band"><div><div className="eyebrow">DEVELOPER ACCESS</div><h2 className="display-2" style={{ marginTop: 16, fontSize: "clamp(2rem, 4vw, 3.6rem)" }}>Siapkan integrasi pertamamu.</h2><p style={{ color: "var(--color-ink-soft)", fontSize: 13, maxWidth: "48ch" }}>Buat workspace developer dan mulai dari lingkungan test.</p></div><Link href="/signup" className="button button-dark">Buat workspace <ArrowUpRight size={16}/></Link></div></div></section>
    </main>
  );
}
