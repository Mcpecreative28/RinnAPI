import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container-shell">
        <div className="footer-grid">
          <div className="footer-col">
            <Link href="/" className="brand-lockup"><BrandMark className="brand-symbol"/><span className="brand-name">rinn<span>api</span></span></Link>
            <p>Infrastruktur pembayaran untuk produk digital dan bisnis Indonesia.</p>
            <p>© {new Date().getFullYear()} RinnAPI. Informasi produk dapat berubah.</p>
          </div>
          <div className="footer-col"><span className="footer-heading">Produk</span><Link href="/features">Fitur</Link><Link href="/integrations">Integrasi</Link><Link href="/pricing">Harga</Link><Link href="/status">Status sistem</Link></div>
          <div className="footer-col"><span className="footer-heading">Developer</span><Link href="/docs">Dokumentasi</Link><Link href="/reference">Referensi API</Link><Link href="/webhooks">Webhooks</Link><Link href="/changelog">Changelog</Link></div>
          <div className="footer-col"><span className="footer-heading">Perusahaan</span><Link href="/about">Tentang</Link><Link href="/security">Keamanan</Link><Link href="/support">Bantuan</Link><Link href="/contact">Kontak</Link></div>
        </div>
      </div>
    </footer>
  );
}
