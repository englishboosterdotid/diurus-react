# Diurus — React + Hono + Cloudflare D1 (satu proyek)

Aplikasi Diurus dalam **satu proyek**: frontend **React 19 + Vite 7 + Tailwind CSS v4 + React Router 7**, backend **Hono 5 + Cloudflare D1 + Drizzle ORM**, dijalankan sebagai **satu Cloudflare Worker**.

- `/api/*` → JSON API (Hono + D1, sesi cookie httpOnly `diurus_session`).
- Sisanya → aset statis hasil build React (`dist/`) dengan fallback SPA (`not_found_handling: "single-page-application"`), jadi rute seperti `/dashboard` atau `/portal` tetap jalan saat di-refresh.

## Fitur & rute

| Rute | Isi |
| --- | --- |
| `/` | Landing page adaptif per vertical (`?v=<id>`): hero, masalah, cara kerja, fitur, 11 vertical pack, perbandingan, harga, Pilot/Founding, FAQ, footer |
| `/audit` | Form Audit Kesehatan Digital (11 vertical) |
| `/audit/hasil/:id` | Hasil audit: skor, 5 dimensi, estimasi bocor, 3 prioritas, CTA WhatsApp |
| `/login` | Login ops / klien + tombol akun demo |
| `/dashboard` | Ops Console: ringkasan, klien, detail klien (booking, konten, tugas, recall, guardrail), kanban konten, approval, recall, laporan |
| `/portal` | Portal Klien: ringkasan, approval konten, konten, review, recall, **booking**, laporan bulanan |

Semua aksi (approve/reject konten, balas review, catat/ubah booking, pindah status konten, ingatkan klien, toggle tugas, ubah status lead) memanggil API lalu memuat ulang data dan menampilkan flash.

## Menjalankan lokal

Prasyarat: Node.js 20+, npm.

```bash
npm install
npm run db:migrate    # buat tabel + seed ke D1 lokal (.wrangler/state)
npm run dev           # menjalankan API (wrangler dev :8787) + React (vite :5173) sekaligus
```

Buka **http://localhost:5173**. Vite mem-proxy `/api/*` ke `http://127.0.0.1:8787` (lihat `vite.config.ts`), jadi cookie sesi tetap same-origin.

Kalau ingin dua terminal terpisah: `npm run dev:api` (port 8787) dan `npm run dev:web` (port 5173).

### Akun demo

Semua password: `diurus123`

| Peran | Email |
| --- | --- |
| Tim Diurus (ops) | `qomar@diurus.id` |
| Klien — Klinik Gigi Senyum Sehat | `senyum-sehat@klien.diurus.id` |
| Klien — Klinik Hewan PawCare | `paw-care@klien.diurus.id` |
| Klien — Sangkal Putung Pak Karto | `pak-karto@klien.diurus.id` |
| Klien — English Camp Pare Bintang | `english-camp@klien.diurus.id` |
| Klien lain | `<id-klien>@klien.diurus.id` |

Data seed: 16 klien, 64 konten, 15 review, 31 pasien recall, 12 tugas, 8 lead, 251 booking, plus angka chat WA per klien.

## Struktur folder

```
migrations/            0001_schema.sql, 0002_seed.sql, 0003_bookings.sql, 0004_bookings_seed.sql
scripts/gen-seed.mjs   generator 0002_seed.sql & 0004_bookings_seed.sql (npm run seed:gen)
server/
  index.ts             entry Worker: /api/* + aset SPA (dist)
  api.ts               semua rute JSON API
  lib/                 schema (Drizzle), db, auth, audit, bookings, verticals, format, tone
src/                   frontend React
  main.tsx, App.tsx    entry + router (createBrowserRouter)
  index.css            Tailwind v4: token warna & komponen .btn/.card/.field/.wrap
  lib/                 api.ts, auth.tsx, data.tsx (provider ops/portal), types.ts, format.ts, bookings.ts, tone.ts, audit.ts, verticals.ts, useVerticals.ts
  components/          ui.tsx, Marketing.tsx (nav/footer adaptif), Pricing.tsx, Booking.tsx
  pages/               Landing, AuditForm, AuditResult, Login, NotFound
    ops/               OpsLayout, Overview, Clients, ClientDetail, Content, Approvals, Recall, Reports
    portal/            PortalLayout, Overview, Approvals, Content, Reviews, Recall, Bookings, Report
public/favicon.svg
wrangler.jsonc         Worker + D1 binding DB + assets ./dist (SPA fallback, /api/* worker-first)
vite.config.ts         React + Tailwind v4 + proxy /api -> 127.0.0.1:8787
tsconfig.json          typecheck frontend (src)
tsconfig.worker.json   typecheck backend (server, @cloudflare/workers-types)
```

## API

Publik & auth: `GET /api/verticals`, `GET /api/me`, `POST /api/login`, `POST /api/logout`, `POST /api/audit`, `GET /api/audit/:id`.

Ops (`role = ops`): `GET /api/ops/data`, `POST /api/ops/content/:id/status`, `POST /api/ops/approvals/:id/remind`, `POST /api/ops/tasks/:id/toggle`, `POST /api/ops/leads/:id/status`, `POST /api/ops/bookings`, `POST /api/ops/bookings/:id/status`.

Portal (klien hanya data sendiri; ops boleh `?client=<id>`): `GET /api/portal/data`, `POST /api/portal/approvals/:id/approve`, `POST /api/portal/approvals/:id/reject`, `POST /api/portal/reviews/:id/reply`, `POST /api/portal/bookings`, `POST /api/portal/bookings/:id/status`.

Semua respons error berbentuk `{ "error": "pesan" }` dengan status 400/401/403/404.

## Build & deploy ke Cloudflare

```bash
npm run build              # typecheck frontend + worker, lalu vite build -> dist/
npx wrangler login
npx wrangler d1 create diurus-db      # salin database_id ke wrangler.jsonc
npm run db:migrate:remote             # buat tabel + seed ke D1 produksi
npm run deploy                        # build + wrangler deploy
```

Setelah deploy, satu Worker melayani semuanya: React di `/`, API di `/api/*`. Ganti `database_id` placeholder di `wrangler.jsonc` sebelum deploy. Seed berisi akun demo berpassword publik — **hapus/ganti akun demo sebelum produksi**.

Paket gratis Workers cukup: 100.000 request/hari, CPU 10 ms/request; D1 gratis 5 juta baris dibaca/hari, 100.000 baris ditulis/hari, 5 GB storage.

## Catatan

- `npm run db:reset` menghapus `.wrangler/state` lalu menjalankan ulang semua migrasi dari nol (hentikan `npm run dev` dulu).
- `npm run seed:gen` menulis ulang `migrations/0002_seed.sql` dan `migrations/0004_bookings_seed.sql` dari `scripts/gen-seed.mjs`.
- Password di-hash SHA-256 + salt agar login tetap di bawah CPU 10 ms paket gratis; untuk produksi ganti ke PBKDF2/scrypt (Workers Paid) atau penyedia auth.
- Tanggal demo memakai `2026-12-21` sebagai "hari ini".
- Bundle awal ~149 KB gzip (React + Router + ikon ter-tree-shake); bisa dikecilkan dengan `React.lazy` per rute.
- Setelah mutasi, data dimuat ulang dari server (`reload()`) supaya angka konsisten — belum ada optimistic update.
- Halaman HTMX versi lama tidak disertakan lagi; frontend hanya React.
