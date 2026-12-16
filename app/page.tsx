import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Code2, GitBranch, LockKeyhole, Network, QrCode, WalletCards } from "lucide-react";
import { db } from "@/db";
import { QuickstartTabs } from "@/components/quickstart-tabs";
import { EndpointExplorer } from "@/components/endpoint-explorer";
import { charges, changelogEntries, statusChecks } from "@/db/schema";

export const dynamic = "force-dynamic";

const capabilities = [
  { n: "01", icon: QrCode, title: "QRIS", body: "Satu pola request untuk membuat dan melacak pembayaran QRIS." },
  { n: "02", icon: WalletCards, title: "Metode pembayaran", body: "Kartu, virtual account, dan e-wallet dalam struktur API yang konsisten." },
  { n: "03", icon: GitBranch, title: "Idempotency", body: "Request berulang tidak seharusnya membuat charge yang sama dua kali." },
  { n: "04", icon: Network, title: "Webhook", body: "Event bertanda tangan, delivery log, dan jejak percobaan." },
  { n: "05", icon: Code2, title: "Developer-first", body: "Respons JSON, error code stabil, dan referensi endpoint yang jelas." },
  { n: "06", icon: LockKeyhole, title: "API key", body: "Kredensial test dan live terpisah, dengan secret yang di-hash." },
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

function RouteDiagram() {
  return (
    <div className="route-board" aria-label="Ilustrasi alur pembayaran dari aplikasi ke berbagai metode pembayaran">
      <div className="route-board-head"><span>PAYMENT ROUTING</span><span className="route-live"><i/> ROUTE MAP / 01</span></div>
      <svg className="route-lines" viewBox="0 0 620 390" fill="none" aria-hidden="true">
        <path d="M185 195H275C312 195 312 86 350 86H432" />
        <path d="M275 195H432" />
        <path d="M275 195C312 195 312 304 350 304H432" />
        <path d="M432 86H510M432 195H510M432 304H510" />
        <circle cx="275" cy="195" r="5"/><circle cx="350" cy="86" r="4"/><circle cx="350" cy="304" r="4"/>
      </svg>
      <div className="route-origin"><span className="route-node-mark"><Network size={20}/></span><strong>Your app</strong><small>ONE API REQUEST</small></div>
      <div className="route-hub"><span>R</span><small>RINNAPI</small></div>
      <div className="route-destinations">
        <div className="route-destination"><span className="route-token route-token-orange">Q</span><span><strong>QRIS</strong><small>Instant payment</small></span><Check size={14}/></div>
        <div className="route-destination"><span className="route-token route-token-ink">V</span><span><strong>Virtual account</strong><small>Bank transfer</small></span><Check size={14}/></div>
        <div className="route-destination"><span className="route-token route-token-olive">E</span><span><strong>E-wallet</strong><small>Digital balance</small></span><Check size={14}/></div>
      </div>
      <div className="route-board-foot"><span>ONE INTEGRATION</span><span>TRACEABLE LIFECYCLE <ArrowUpRight size={12}/></span></div>
    </div>
  );
}

export default async function HomePage() {
  const overview = await getOverview();
  return (
    <main id="main">
      <section className="hero-v2">
        <div className="container-shell">
          <div className="hero-kicker"><span className="eyebrow">PAYMENT INFRASTRUCTURE / INDONESIA</span><span className="hero-index">01 — 06 / PLATFORM</span></div>
          <div className="hero-v2-grid">
            <div className="hero-v2-copy">
              <h1 className="hero-title">Payments,<br/><em>minus</em> the maze.</h1>
              <p className="hero-lede">Satu Payment API untuk menghubungkan berbagai metode pembayaran. Integrasi yang lebih jelas, transaksi yang lebih mudah ditelusuri.</p>
              <div className="hero-v2-actions">
                <Link href="/signup" className="button button-dark">Mulai integrasi <ArrowUpRight size={16}/></Link>
                <Link href="/docs/intro" className="hero-text-link">Baca quickstart <ArrowRight size={15}/></Link>
              </div>
              <div className="hero-proof"><span className="proof-dot"/> TEST ENVIRONMENT AVAILABLE <span className="proof-separator"/> NO LIVE CHARGE</div>
            </div>
            <RouteDiagram/>
          </div>
          <div className="hero-bottomline"><span>BUILT FOR DEVELOPERS & PAYMENT TEAMS</span><span>API VERSION / V1 <ArrowDownRight size={13}/></span></div>
        </div>
      </section>

      <section className="overview-v2">
        <div className="container-shell overview-v2-grid">
          <div className="overview-label"><span className="eyebrow">SYSTEM SNAPSHOT</span><p>Angka operasional dari database RinnAPI.</p></div>
          <div className="overview-metrics">
            <div><strong>{overview.total === null ? "—" : overview.total.toLocaleString("id-ID")}</strong><span>CHARGES RECORDED</span></div>
            <div><strong>{overview.success === null ? "—" : `${overview.success.toFixed(1)}%`}</strong><span>SUCCESS RATE</span></div>
            <div><strong>{overview.checks === null ? "—" : overview.checks.toLocaleString("id-ID")}</strong><span>STATUS CHECKS</span></div>
            <div className="metric-connection"><strong><i className={overview.connected ? "connection-dot is-up" : "connection-dot"}/>{overview.connected ? "CONNECTED" : "OFFLINE"}</strong><span>DATABASE</span></div>
          </div>
        </div>
      </section>

      <section className="capabilities-v2 section-paper">
        <div className="container-shell">
          <div className="section-intro-v2">
            <div><span className="eyebrow">THE BUILDING BLOCKS</span><h2>One API.<br/><em>Every moving part.</em></h2></div>
            <p>Lapisan pembayaran yang dirancang sebagai satu sistem. Dari pembuatan charge sampai event yang diterima kembali.</p>
          </div>
          <div className="capability-grid-v2">
            {capabilities.map(({n,icon:Icon,title,body})=><article className="capability-card-v2" key={n}><div className="capability-card-top"><span>{n} / 06</span><Icon size={19} strokeWidth={1.6}/></div><h3>{title}</h3><p>{body}</p><span className="capability-arrow"><ArrowUpRight size={15}/></span></article>)}
          </div>
        </div>
      </section>

      <section className="quickstart-v2">
        <div className="container-shell quickstart-v2-grid">
          <div className="quickstart-v2-copy"><span className="eyebrow">GET TO THE FIRST REQUEST</span><h2>From zero<br/>to <em>first call.</em></h2><p>Buat API key test, lalu kirim request dari backend milikmu. Secret tetap berada di server, bukan di browser publik.</p><Link href="/docs/intro" className="hero-text-link">Lihat dokumentasi <ArrowRight size={15}/></Link></div>
          <div className="quickstart-v2-panel"><div className="panel-topline"><span>01 / QUICKSTART</span><span>NODE.JS</span></div><QuickstartTabs/></div>
        </div>
      </section>

      <section className="playground-v2 section-paper">
        <div className="container-shell"><div className="section-intro-v2"><div><span className="eyebrow">INTERACTIVE REFERENCE</span><h2>Test the<br/><em>request shape.</em></h2></div><p>Eksplorasi struktur request dan respons API menggunakan kredensial test.</p></div><EndpointExplorer/></div>
      </section>

      <section className="plans-v2">
        <div className="container-shell">
          <div className="section-intro-v2 section-intro-invert"><div><span className="eyebrow">BUILT TO SCALE WITH YOU</span><h2>Start small.<br/><em>Build forward.</em></h2></div><p>Pilih cakupan layanan sesuai tahap integrasi. Harga transaksi belum dipublikasikan.</p></div>
          <div className="plans-grid-v2">
            {[["01","Developer","Untuk evaluasi dan integrasi awal","Test API, dokumentasi, workspace developer"],["02","Growth","Untuk operasional yang berkembang","Monitoring, webhook, dukungan integrasi"],["03","Enterprise","Untuk kebutuhan operasional khusus","SLA, rekonsiliasi, pembahasan volume"]].map(([n,name,desc,detail])=><article key={name} className="plan-card-v2"><span>{n} / {name.toUpperCase()}</span><h3>{desc}</h3><p>{detail}</p><Link href="/pricing">Explore scope <ArrowUpRight size={14}/></Link></article>)}
          </div>
        </div>
      </section>

      <section className="release-v2 section-paper">
        <div className="container-shell"><div className="release-head-v2"><div><span className="eyebrow">CHANGELOG / LOGBOOK</span><h2>Built in the open.</h2></div><Link href="/changelog" className="hero-text-link">All releases <ArrowRight size={15}/></Link></div>
          {overview.latest.length ? <div className="release-list-v2">{overview.latest.map(item=><Link key={item.version} href="/changelog"><span>{item.version}</span><strong>{item.title}</strong><ArrowUpRight size={15}/></Link>)}</div> : <p className="release-empty">Belum ada rilis yang tersimpan.</p>}
          <div className="final-cta-v2"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Make your next<br/><em>integration simpler.</em></h2></div><Link href="/signup" className="button button-accent">Create workspace <ArrowUpRight size={16}/></Link></div>
        </div>
      </section>
    </main>
  );
}
