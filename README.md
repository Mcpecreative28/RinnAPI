# RinnAPI

Payment API untuk integrasi metode pembayaran Indonesia. Repository ini berisi fondasi aplikasi Next.js, sistem desain, dan implementasi backend yang sedang dikembangkan.

> **Status: foundation / development.** Jangan gunakan untuk memproses pembayaran nyata. Endpoint create charge dan refund saat ini sengaja mengembalikan `503 provider_not_configured` sampai adapter provider sungguhan tersedia; tidak ada transaksi atau refund palsu yang dibuat. Integrasi payment provider, settlement, compliance, dan pengujian keamanan harus selesai sebelum produksi.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict
- Tailwind CSS v4
- Drizzle ORM + Neon Postgres
- better-auth
- Zod
- Motion, GSAP, Lenis
- Lucide React

## Menjalankan lokal

Persyaratan: Node.js 22+, pnpm 10+, dan database Neon Postgres.

```bash
pnpm install
cp .env.example .env.local
```

Isi `.env.local` dengan kredensial milikmu. Jangan commit file environment.

```bash
pnpm dev
```

Buka http://localhost:3000.

## Environment

Lihat `.env.example`. `DATABASE_URL` harus berasal dari project Neon milikmu. OAuth credentials opsional saat pengembangan awal. Untuk pendaftaran dengan verifikasi email, isi `RESEND_API_KEY` dan `AUTH_EMAIL_FROM` menggunakan domain pengirim yang sudah diverifikasi di Resend. Untuk membuat webhook, isi `WEBHOOK_SECRET_ENCRYPTION_KEY` dengan 32 byte acak dalam format hex (`openssl rand -hex 32`). Secret webhook baru dienkripsi AES-256-GCM sebelum disimpan. Untuk koneksi payment provider milik merchant, isi `PROVIDER_CREDENTIALS_ENCRYPTION_KEY` dengan kunci acak 32 byte yang berbeda; kredensial Midtrans/Xendit dienkripsi AES-256-GCM dan tidak pernah dikembalikan oleh API. Kredensial milik platform (opsional) menggunakan variabel `MIDTRANS_*` dan `XENDIT_*` di environment server.

## Payment provider architecture

Lihat [`docs/provider-architecture.md`](./docs/provider-architecture.md) untuk kontrak adapter, lifecycle transaksi, webhook, idempotency, reconciliation, dan roadmap provider. Keputusan credential ownership adalah hybrid: kredensial platform di environment server dan kredensial merchant terenkripsi di database. Registry credential sudah tersedia, tetapi adapter provider nyata belum aktif; endpoint charge/refund tidak boleh dianggap memindahkan dana.

## Database

```bash
pnpm db:push
pnpm db:seed
```

Jalankan setelah schema dan seed tersedia pada fase database. Jangan jalankan seed terhadap database produksi.

## Scripts

- `pnpm dev` — development server
- `pnpm build` — production build
- `pnpm typecheck` — TypeScript check
- `pnpm db:push` — push schema ke Neon
- `pnpm db:seed` — isi data development

## Keamanan dan batasan

- API key harus disimpan dalam bentuk hash, bukan plaintext.
- Secret hanya berada di environment server.
- Jangan mengirim data kartu sensitif melalui aplikasi ini.
- Implementasi payment provider dan webhook perlu verifikasi signature.
- Data seed hanya untuk development dan harus diberi label.

## Struktur

```
app/                 Next.js App Router
components/          Komponen antarmuka
db/                  Schema, migration, seed
lib/                 Konfigurasi, validasi, utilitas
public/              Asset statis dan brand mark
DESIGN.md            Kontrak visual produk
```

## Lisensi

MIT. Lihat [`LICENSE`](./LICENSE).
