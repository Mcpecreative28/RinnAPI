import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Code2, GitBranch, Globe2, LockKeyhole, Network, QrCode, WalletCards } from "lucide-react";

const features = [
  { n: "01", icon: QrCode, title: "QRIS dalam satu alur", body: "Terima pembayaran QRIS melalui satu pola integrasi dan lifecycle transaksi yang konsisten." },
  { n: "02", icon: WalletCards, title: "Metode pembayaran", body: "Rancang alur kartu, virtual account, dan e-wallet tanpa menyebarkan logika ke banyak tempat." },
  { n: "03", icon: GitBranch, title: "Idempotency", body: "Kunci idempotensi membantu mencegah charge ganda saat request dikirim ulang." },
  { n: "04", icon: Network, title: "Webhook terukur", body: "Terima event transaksi dengan signature, percobaan ulang, dan delivery log." },
  { n: "05", icon: Code2, title: "API yang terbaca", body: "Respons JSON konsisten, kode error stabil, dan referensi endpoint yang dapat dicoba." },
  { n: "06", icon: LockKeyhole, title: "Kontrol akses", body: "API key terpisah untuk test dan live, dengan hash di sisi penyimpanan." },
];

export default function HomePage() {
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
              <div>&nbsp;&nbsp;"amount": 125000,</div>
              <div>&nbsp;&nbsp;"currency": "IDR",</div>
              <div>&nbsp;&nbsp;"method": "qris"</div>
              <div className="muted">{"}"}</div>
            </div>
            <div className="terminal-result"><span>RESPONSE / 201 CREATED</span><strong>charge_created</strong></div>
          </div>
        </div>
      </section>

      <section className="section-void">
        <div className="container-shell">
          <div className="section-head">
            <div><div className="eyebrow" style={{ color: "var(--color-on-void-soft)" }}>PLATFORM OVERVIEW</div><h2 className="display-2" style={{ marginTop: 20 }}>Satu integrasi.<br/>Banyak jalur transaksi.</h2></div>
            <p>RinnAPI sedang dibangun. Metrik produksi dan uptime akan ditampilkan setelah layanan serta pencatatan operasional aktif.</p>
          </div>
          <div className="metric-grid">
            <div className="metric"><strong>4</strong><span>Kelompok metode pembayaran</span></div>
            <div className="metric"><strong>1</strong><span>API surface</span></div>
            <div className="metric"><strong>24/7</strong><span>Desain observabilitas</span></div>
            <div className="metric"><strong>v0.1</strong><span>Foundation release</span></div>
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
        <div className="container-shell">
          <div className="cta-band">
            <div><div className="eyebrow">START IN TEST MODE</div><h2 className="display-2" style={{ marginTop: 16, fontSize: "clamp(2rem, 4vw, 3.6rem)" }}>Mulai dari satu request.</h2><p style={{ color: "var(--color-ink-soft)", fontSize: 13, maxWidth: "48ch" }}>Buat akun, ambil API key test, lalu ikuti quickstart sebelum menghubungkan sistem pembayaran.</p></div>
            <Link href="/docs" className="button button-dark">Buka quickstart <ArrowUpRight size={16}/></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
