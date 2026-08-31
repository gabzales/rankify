# Rankify

Platform scoring turnamen Free Fire — OCR otomatis (client-side, gratis, tanpa API key),
hitung poin otomatis, dan leaderboard realtime.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind v4
- Neon (Postgres serverless) + Drizzle ORM
- Auth.js (credentials, bcrypt) — bukan Supabase Auth
- Vercel Blob (siap dipakai untuk upload logo/banner — belum di-wire ke UI)
- Tesseract.js untuk OCR di browser
- html2canvas untuk export leaderboard ke PNG

## Setup

1. Buat database di https://neon.tech, salin connection string.
2. Buat file `.env.local`, isi:
   ```
   DATABASE_URL=postgresql://...
   AUTH_SECRET=<generate dengan: npx auth secret>
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Push schema ke Neon:
   ```
   npx drizzle-kit push
   ```
   (atau `npx drizzle-kit migrate` untuk pakai file migration di `drizzle/`)
5. Jalankan dev server:
   ```
   npm run dev
   ```

## Alur pemakaian

1. Daftar akun organizer di `/register`, login di `/login`.
2. Di `/admin`, buat tournament baru.
3. Di halaman detail tournament (`/admin/tournaments/[id]`):
   - Tambahkan team peserta.
   - Tambahkan match.
   - Klik "Upload Hasil" pada match -> upload screenshot hasil pertandingan ->
     OCR jalan otomatis di browser -> review/edit hasil bacaan -> assign tiap
     baris ke team terdaftar -> Commit.
   - Leaderboard di bawah halaman otomatis update.
4. Set status tournament ke "live" atau "finished" agar tampil publik di `/tournaments`.
5. Halaman publik `/tournaments/[id]` menampilkan leaderboard tanpa perlu login,
   dengan tombol export PNG.

## Catatan

- OCR di-tune untuk format baris "RANK NAMA_TIM KILLS" hasil screenshot Free Fire.
  Karena variasi tampilan game cukup besar, selalu ada langkah review manual
  sebelum data di-commit -- ini disengaja supaya poin tidak pernah salah karena
  salah baca OCR.
- Leaderboard saat ini update via revalidatePath (refresh saat commit terjadi),
  belum polling/websocket realtime. Cukup untuk MVP; bisa upgrade ke
  Pusher/Ably nanti kalau perlu true realtime.

## Superadmin

Ada role "admin" terpisah dari "organizer" yang bisa:
- Melihat & mengelola **semua** user (ubah role, suspend/aktifkan, hapus akun).
- Melihat & mengelola **semua** tournament siapapun (ubah status, ubah visibilitas
  publik/privat, hapus).
- Mengatur pengaturan situs global: nama situs, tagline, buka/tutup pendaftaran
  akun baru, dan mode maintenance (saat aktif, hanya admin yang bisa akses situs,
  user lain diarahkan ke halaman maintenance).

### Cara jadi admin pertama kali

1. Register akun biasa dulu lewat `/register`.
2. Jalankan:
   ```
   npm run make-admin -- your@email.com
   ```
3. Logout lalu login ulang (atau tunggu request berikutnya — role di-refresh
   otomatis tiap request lewat JWT callback). Menu "Superadmin" akan muncul
   di navbar, dan `/superadmin` bisa diakses.

Admin berikutnya bisa langsung dipromosikan lewat tab **Users** di `/superadmin`
tanpa perlu script lagi.

## Keamanan

### SQL Injection
Semua query database lewat Drizzle ORM (parameterized queries) — tidak ada
raw SQL string concatenation di manapun dalam codebase. Aman by construction.

### Bot / DDoS protection (Cloudflare Turnstile)
Login dan register dilindungi Turnstile (captcha invisible Cloudflare, gratis).
Setup:
1. Buka https://dash.cloudflare.com > Turnstile, buat widget baru, pilih
   mode "Managed" atau "Invisible".
2. Copy **Site Key** dan **Secret Key**.
3. Isi di `.env.local` (dan di Environment Variables Vercel):
   ```
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAA...
   TURNSTILE_SECRET_KEY=0x4AAAAAAA...
   ```
4. **Wajib diisi di production** — kalau kosong saat `NODE_ENV=production`,
   verifikasi akan gagal-tertutup (menolak semua submit) daripada diam-diam
   menonaktifkan proteksi. Di local dev tanpa key, verifikasi otomatis lolos
   supaya tidak menghalangi development.

Verifikasi token Turnstile dilakukan di server (`lib/security/turnstile.ts`),
bukan cuma render widget di client — widget client-side sendirian tidak
memberi proteksi apapun karena bisa dilewati dengan submit form langsung.

### Rate limiting
Endpoint sensitif (login, register, buat tournament, tambah team/match, commit
hasil match) dibatasi lewat `lib/security/rate-limit.ts` (in-memory, per-proses).
**Batasan jujur**: di Vercel serverless, tiap invocation bisa jalan di instance
berbeda, jadi rate limit ini bukan jaminan keras di deployment terdistribusi —
tapi tetap menangkap mayoritas abuse dunia nyata (script yang hammer satu
instance warm berulang-ulang) tanpa biaya tambahan.

Untuk proteksi DDoS/brute-force yang benar-benar keras, tambahkan salah satu:
- **Cloudflare di depan domain** (gratis) — WAF, rate limiting di edge,
  DDoS mitigation otomatis sebelum traffic sampai ke Vercel.
- **Vercel Firewall / Attack Challenge Mode** (built-in di dashboard Vercel).
- Ganti `lib/security/rate-limit.ts` dengan **Upstash Redis** atau **Vercel KV**
  untuk rate limit yang konsisten lintas instance.

### Kredensial
- Tidak ada API key/secret hardcoded di source code (sudah diaudit).
- Password di-hash dengan bcrypt (cost factor 10), tidak pernah disimpan
  plaintext, tidak pernah dikirim balik ke client dalam bentuk apapun.
- `.env*` sudah masuk `.gitignore` — pastikan tidak pernah commit file ini.
- `AUTH_SECRET` wajib unik per deployment, generate dengan
  `openssl rand -base64 32`, jangan pernah dipakai ulang antar project.

### Otorisasi & scope
- Setiap server action yang mengubah data tournament/team/match/hasil
  memverifikasi `organizerId` cocok dengan session yang login (bukan cuma
  cek "sudah login", tapi cek kepemilikan spesifik).
- `commitMatchResult` juga memverifikasi setiap `teamId` yang direferensikan
  benar-benar terdaftar di tournament yang sama — mencegah organizer meng-
  assign hasil ke team milik tournament lain.
- Semua action superadmin (`/lib/actions/admin-*.ts`, `/lib/actions/site-settings.ts`)
  dijaga `requireAdmin()` yang mengecek `role === "admin"` dari database,
  bukan dari klaim di client.
- Tidak ditemukan pola backdoor/bypass-auth di codebase (sudah diaudit
  dengan grep terhadap pola umum bypass, debug flag, dan hardcoded exception).

### Security headers
`next.config.ts` mengirim header berikut di semua response:
`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
`Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`, dan
`Content-Security-Policy` yang membatasi script/style/frame hanya dari
domain sendiri + Cloudflare Turnstile.

### Yang masih jadi tanggung jawabmu
- Aktifkan **Cloudflare** di depan domain produksi untuk lapisan DDoS/WAF
  yang sesungguhnya — rate limiter di app ini adalah lapisan kedua, bukan
  pengganti proteksi di level jaringan.
- Rotasi `AUTH_SECRET` dan kredensial Neon kalau pernah bocor/ter-commit
  tidak sengaja.
- Pantau Neon dashboard untuk traffic/query anomali.
