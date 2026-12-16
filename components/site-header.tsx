import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

const links = [
  ["Produk", "/features"],
  ["Dokumentasi", "/docs"],
  ["Referensi API", "/reference"],
  ["Harga", "/pricing"],
];

export function SiteHeader() {
  return (
    <header className="site-header site-header-v2">
      <div className="container-shell nav-shell">
        <Link href="/" className="brand-lockup" aria-label="RinnAPI beranda">
          <BrandMark className="brand-symbol" />
          <span className="brand-name">rinn<span>api</span></span>
          <span className="brand-edition">PAYMENTS / ID</span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="nav-actions">
          <Link className="nav-status" href="/status"><i/> System status</Link>
          <Link className="nav-signin" href="/signin">Masuk</Link>
          <Link className="button button-dark nav-cta" href="/signup">Get started <ArrowUpRight size={15}/></Link>
          <details className="mobile-menu">
            <summary aria-label="Buka menu"><Menu size={21}/></summary>
            <nav aria-label="Navigasi seluler">
              {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
              <Link href="/status">System status</Link>
              <Link href="/signin">Masuk</Link>
              <Link href="/signup">Get started</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
