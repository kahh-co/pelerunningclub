# Pelerun Club — Website Komunitas

Website komunitas lari santai **Pelerun Club** dengan tagline
_“Lari dulu, gaya belakangan.”_ Dibangun dengan Next.js 16 (App Router),
React 19, TypeScript strict, Tailwind CSS v4, Supabase (Postgres + Storage),
dan siap di-deploy ke Vercel.

Konten publik (galeri, dokumentasi, jadwal lari) diambil dari Supabase dan
diatur lewat panel moderator di `/moderator`:

- **Satu akun moderator** (tanpa pendaftaran publik) dengan login berbasis
  environment variable.
- **Galeri**: upload banyak foto sekaligus, atur teks alternatif, urutan,
  publikasi, dan hapus.
- **Dokumentasi**: buat draft, upload sampul, tambah foto album (bisa
  dijadikan sampul), upload video recap (MP4/WebM), atau pakai URL video
  langsung; publikasikan setelah sampul siap.
- **Jadwal lari**: tambah, ubah, urutkan, sembunyikan (draft), dan hapus sesi.

## Akun moderator

Akun moderator yang sudah dibuat untuk login di `/moderator/login`:

| | |
|---|---|
| **Email** | `moderator@pelerun.club` |
| **Password** | Tidak disimpan di repo — lihat `.env.local` / pengelola password |

- Pasangan `MODERATOR_EMAIL`, `MODERATOR_PASSWORD_HASH`, dan `AUTH_SECRET` untuk
  akun ini sudah ditulis di `.env.local` (tidak ikut ter-commit karena masuk
  `.gitignore`). Untuk Vercel, salin ketiga nilai tersebut dari `.env.local` ke
  Environment Variables.
- Ganti password kapan saja:
  `npm run auth:setup -- moderator@pelerun.club "password-baru"` (minimal 12
  karakter), lalu perbarui `MODERATOR_PASSWORD_HASH` dan `AUTH_SECRET` di
  `.env.local` serta Environment Variables Vercel, kemudian redeploy.
- **Penting:** jangan pernah menulis password dalam teks biasa di repo, README,
  atau file yang ter-commit.

Jika environment Supabase belum diisi, situs publik tetap bisa dibuka dengan
konten kosong/fallback (galeri & dokumentasi menampilkan empty state, jadwal
memakai `content/schedule.ts`), sedangkan panel moderator menampilkan panduan
setup.

## Menjalankan proyek

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev        # http://localhost:3000
```

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run lint` | ESLint (`eslint .`) |
| `npm run typecheck` | Pemeriksaan tipe (`tsc --noEmit`) |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run auth:setup` | Membuat hash password moderator & `AUTH_SECRET` |
| `npm run supabase:check` | Memeriksa koneksi Supabase: env, tabel, bucket `media`, dan RLS anon |

## Setup (sekali saja)

### 1. Buat project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor → New query**, salin seluruh isi
   [`supabase/setup.sql`](supabase/setup.sql), lalu jalankan. File ini membuat:
   - tabel `media`, `gallery_items`, `documentation`, `documentation_photos`,
     `run_sessions` beserta indeks,
   - RLS aktif tanpa policy publik (akses hanya lewat server memakai service
     role key) beserta `GRANT` tabel untuk `service_role`,
   - bucket Storage publik bernama `media` (batas 100 MB per file; MIME
     `image/webp`, `video/mp4`, `video/webm`),
   - 3 contoh sesi lari awal, hanya jika tabel `run_sessions` masih kosong.
3. Buka **Project Settings → API** (atau **API Keys**) dan catat:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key / anon key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     (alternatif: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
   - **Secret key / service_role key** → `SUPABASE_SERVICE_ROLE_KEY`
     (alternatif: `SUPABASE_SECRET_KEY`) — **hanya untuk server, jangan pernah
     diberi prefix `NEXT_PUBLIC_`**.

### 2. Atur akun moderator

Satu akun moderator sudah dibuat (lihat bagian **Akun moderator** di atas) dan
kredensialnya sudah ada di `.env.local`. Kalau mau membuat ulang / mengganti
password:

```bash
npm run auth:setup
# atau menentukan email & password sendiri (password minimal 12 karakter):
npm run auth:setup -- moderator@pelerun.club "password-pilihanmu"
```

Script akan mencetak `MODERATOR_EMAIL`, `MODERATOR_PASSWORD_HASH`, dan
`AUTH_SECRET`. Salin ketiganya ke `.env.local` (lokal) atau Environment
Variables Vercel.

- Tidak ada halaman registrasi. Satu-satunya akun adalah yang ada di env.
- Lupa password / ganti email: jalankan `npm run auth:setup` lagi, timpa
  `MODERATOR_PASSWORD_HASH` (dan `MODERATOR_EMAIL` bila berubah), lalu
  redeploy/restart.
- Sesi login disimpan di cookie HttpOnly `pelerun_moderator_session` (JWT
  bertanda tangan `AUTH_SECRET`, berlaku 7 hari, `Secure` di produksi).
- Percobaan login dibatasi 8 kali per 10 menit per IP (in-memory, per instance
  server).

### 3. Isi `.env.local`

Salin `.env.example` menjadi `.env.local`, lalu isi:

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | opsional | Domain final untuk metadata, `sitemap.xml`, `robots.txt`, Open Graph. Default `https://pelerun.club`. |
| `NEXT_PUBLIC_SUPABASE_URL` | ya (untuk CRUD) | URL project Supabase. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya (untuk CRUD) | Anon/publishable key; hanya dipakai browser untuk upload langsung ke Storage lewat signed URL. Fallback: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `SUPABASE_SERVICE_ROLE_KEY` | ya (untuk CRUD) | Service role/secret key; hanya server. Fallback: `SUPABASE_SECRET_KEY`. |
| `SUPABASE_STORAGE_BUCKET` | opsional | Nama bucket, default `media`. |
| `MODERATOR_EMAIL` | ya | Email moderator. |
| `MODERATOR_PASSWORD_HASH` | ya | Hash `scrypt:garam:hash` dari `npm run auth:setup`. |
| `AUTH_SECRET` | ya | Minimal 32 karakter acak untuk menandatangani cookie sesi. |

> Catatan build: `next.config.ts` membaca `NEXT_PUBLIC_SUPABASE_URL` saat
> build/start untuk mendaftarkan host gambar Supabase (`images.remotePatterns`).
> Pastikan variabel ini sudah ada di environment **sebelum** `npm run build`
> atau deploy Vercel, supaya `next/image` diizinkan memuat foto dari Storage.

Verifikasi koneksi setelah `.env.local` diisi dan `supabase/setup.sql`
dijalankan:

```bash
npm run supabase:check
```

Script akan mengecek ketiga env, keberadaan 5 tabel, bucket `media` (harus
publik), dan memastikan anon key tertolak RLS. Jika muncul
`permission denied for table ...`, jalankan ulang bagian `GRANT` di
`supabase/setup.sql` (project Supabase baru kadang belum memberi hak akses
tabel ke `service_role`).

### 4. Deploy ke Vercel

1. Push repo ke GitHub/GitLab, lalu import project di Vercel.
2. Tambahkan semua environment variable di atas untuk Production (dan Preview
   bila perlu) lewat **Project Settings → Environment Variables**.
3. Deploy. Setelah domain final diketahui, isi `NEXT_PUBLIC_SITE_URL` lalu
   redeploy.
4. Buka `https://domain-kamu/moderator/login` dan masuk dengan akun moderator.

## Cara pakai panel moderator

Login di `/moderator/login` (tidak diindeks mesin pencari; `proxy.ts`
melindungi seluruh rute `/moderator` dan menambahkan header
`X-Robots-Tag: noindex, nofollow, noarchive`).

- **Ringkasan** (`/moderator`): jumlah konten dan tautan cepat.
- **Galeri** (`/moderator/galeri`): pilih hingga 20 foto sekaligus, isi teks
  alternatif per foto, upload, lalu atur publikasi/urutan/teks atau hapus.
  Foto galeri langsung tayang setelah diupload.
- **Dokumentasi** (`/moderator/dokumentasi`):
  1. **Tambah dokumentasi** → isi tipe, tanggal, judul, slug (opsional), dan
     ringkasan → simpan sebagai **draft** otomatis.
  2. Di halaman kelola (`/moderator/dokumentasi/[id]`): upload **sampul**
     (wajib sebelum publikasi), tambah **foto album**, upload **video recap**
     (MP4/WebM) bila ada.
  3. Centang **Publikasikan dokumentasi** di bagian Informasi dasar lalu
     simpan. Dokumentasi tayang di homepage dan `/dokumentasi/[slug]`.
  4. Menghapus dokumentasi akan menghapus sampul, seluruh foto, dan video
     upload miliknya (termasuk file di Storage).
- **Jadwal** (`/moderator/jadwal`): tambah sesi lari, edit, ubah urutan
  (urutan atas tampil lebih dulu), sembunyikan lewat opsi tampil publik, atau
  hapus. Perubahan langsung memperbarui homepage.

### Aturan batas upload

| Jenis | Input | Diproses di browser | Batas akhir di Storage |
|---|---|---|---|
| Foto (galeri, sampul, dokumentasi) | JPG/PNG/WebP ≤ 30 MB | Dikonversi ke WebP, sisi terpanjang maks. 2560 px, kualitas 0.86; metadata EXIF/GPS hilang karena digambar ulang ke canvas | ≤ 15 MB |
| Video recap | MP4/WebM ≤ 100 MB | Tanpa transcode | ≤ 100 MB |

- File `.mov`/QuickTime ditolak—konversi ke MP4 terlebih dahulu.
- Upload berjalan **langsung dari browser ke Supabase Storage** memakai signed
  upload URL dari server action, sehingga tidak terkena batas body 4,5 MB
  function Vercel. Jangan tutup atau muat ulang halaman saat upload berjalan.
- Player di situs publik hanya memutar file/video URL langsung (MP4/WebM).
  Halaman YouTube/media sosial tidak didukung sebagai URL video eksternal.
- Video recap tampil di halaman detail selama dokumentasi punya video (upload
  atau URL), apa pun tipe dokumentasinya; tipe hanya memengaruhi label/badge.
- Setelah upload, server memverifikasi file di Storage sebelum mencatatnya ke
  tabel `media`; file yatim dibersihkan lewat `cleanupMediaIfUnreferenced`.

## Konsep teknis singkat

- **Server Actions + data layer** (`app/`, `lib/actions/`, `lib/data/`) berada
  dalam proyek Next.js yang sama; tidak ada server terpisah.
- Semua server action admin memeriksa sesi moderator dan kelengkapan Supabase
  (`checkModeratorAction()`).
- Fungsi baca publik dibungkus `React.cache()` dan memberi fallback aman bila
  Supabase belum dikonfigurasi/tidak dapat dihubungi.
- Setiap mutasi memanggil `revalidatePublicContent()` untuk menyegarkan
  homepage, halaman detail dokumentasi, sitemap, dan layout panel moderator.
- Form admin menjaga isian saat validasi gagal (nilai dikembalikan server dan
  form di-remount lewat `useAttemptedFormAction`).
- Konten yang tetap statis ada di `content/`: `site.ts` (identitas & tautan)
  dan `schedule.ts` (jadwal fallback bila Supabase kosong/belum diatur).

## Struktur

```
app/
  layout.tsx                       Font, metadata global, viewport
  globals.css                      Token warna Tailwind v4, komponen admin, animasi
  not-found.tsx, sitemap.ts, robots.ts, icon.svg
  (public)/
    layout.tsx                     Skip link, Navbar, main, Footer
    page.tsx                       Homepage: Hero → langkah → jadwal → galeri → dokumentasi → gabung
    dokumentasi/[slug]/page.tsx    Detail dokumentasi (DB-driven, lightbox + video, 404 bila belum tayang)
  moderator/
    layout.tsx                     Metadata panel, noindex
    login/page.tsx                 Halaman login
    (dashboard)/
      layout.tsx, loading.tsx, error.tsx, page.tsx
      galeri/page.tsx
      dokumentasi/page.tsx, baru/page.tsx, [id]/page.tsx
      jadwal/page.tsx
components/
  Navbar, NavLinks, MobileMenu, Hero, HeroBackground, StepStrip,
  ScheduleSection, GallerySection, Lightbox, DocsSection, DocTypeBadge,
  JoinSection, Footer, LogoSlot
  moderator/                       Komponen panel (form, upload, manajer konten)
content/
  site.ts                          Konfigurasi situs & tautan
  schedule.ts                      Jadwal fallback (tanpa Supabase)
lib/
  actions/                         Server actions: auth, uploads, gallery, documentation, schedule
  auth/                            Sesi JWT (jose), hash scrypt, guard moderator
  data/                            Query publik (cache) & admin (CRUD)
  supabase/                        Konfigurasi & admin client (server-only)
  upload/                          Persiapan gambar (WebP), upload bertanda tangan, tipe & batas
  format.ts, forms.ts, media-server.ts, revalidate.ts, types.ts, validation.ts
proxy.ts                           Proteksi rute /moderator & redirect user login
supabase/setup.sql                 Skema tabel, RLS, bucket media, seed jadwal
scripts/setup-auth.mjs             Generator kredensial moderator
scripts/check-supabase.mjs         Pemeriksa koneksi, tabel, bucket & RLS Supabase
public/                            logo.svg, landing.jpeg, og.png
```

## Konten statis & placeholder

- **Identitas & tautan situs** — `content/site.ts`: ganti `whatsappUrl`,
  `stravaUrl`, `instagramUrl` (opsional), dan `contactEmail` dengan data resmi.
  Logo memakai `public/images/logo.svg`; kosongkan `logoSrc` untuk fallback
  kotak “LOGO”.
- **Jadwal fallback** — `content/schedule.ts` dipakai hanya bila Supabase belum
  diatur atau tabel `run_sessions` kosong. Setelah tersambung, kelola lewat
  panel moderator.
- **Gambar bawaan** — `public/og.png` (Open Graph 1200×630),
  `public/images/landing.jpeg` (hero), `app/icon.svg` (favicon).

## Daftar `[ISI]` sebelum rilis

- [ ] Nomor/tautan grup **WhatsApp** (`content/site.ts`)
- [ ] Tautan klub **Strava** (`content/site.ts`)
- [ ] Akun **Instagram** (`content/site.ts`) — hapus properti bila belum ada
- [ ] Email kontak hapus foto (`content/site.ts`)
- [x] Project Supabase dibuat & `supabase/setup.sql` dijalankan
- [ ] Environment variable Supabase + moderator diisi di Vercel (termasuk saat build)
- [ ] Domain final di `NEXT_PUBLIC_SITE_URL`
- [ ] Foto kegiatan asli beserta izin anggota diupload lewat panel
- [ ] Jadwal, dokumentasi, dan video resmi dilengkapi lewat panel
- [ ] Gambar Open Graph final (`public/og.png`) bila ingin selain bawaan

## Aksesibilitas & perilaku

- Warna: lime `#D7FF00`, ink `#0D0D0D`, paper `#F5F5F0`, muted `#555555`.
- Font: Barlow Condensed 800/900 italic untuk judul, Inter 400/500/700 untuk
  teks—dimuat lewat `next/font/google`.
- Skip link “Lewati ke konten utama” adalah fokus pertama saat menekan Tab.
- Cincin fokus dua warna terlihat di latar gelap, terang, maupun lime.
- Area sentuh tombol dan tautan navigasi minimal 44 px.
- Menu HP: tombol `aria-expanded`/`aria-controls`, fokus pindah ke tautan
  pertama, `Esc` menutup dan mengembalikan fokus.
- Lightbox: `role="dialog"` + `aria-modal`, fokus terkunci, `←`/`→` berpindah
  foto, `Esc` menutup dan mengembalikan fokus, geser kiri/kanan di layar sentuh.
- Hormati `prefers-reduced-motion`.
- Halaman publik: empty state yang rapi saat galeri/dokumentasi masih kosong.

## Pengujian

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

Checklist manual (lebar uji 390, 768, 1024, 1440 px):

- [ ] Tidak ada gulir horizontal di semua lebar uji (publik & panel).
- [ ] Homepage menampilkan jadwal, galeri, dan dokumentasi dari Supabase; saat
      kosong/belum diatur tampil empty state dan jadwal fallback.
- [ ] `/dokumentasi/slug-ngawur` dan dokumentasi draft menghasilkan 404.
- [ ] `/moderator` mengarah ke login; password salah menampilkan pesan dan
      isian tidak hilang; login benar masuk ke Ringkasan.
- [ ] Setelah login, halaman `/moderator/*` memiliki header `X-Robots-Tag:
      noindex, nofollow, noarchive`.
- [ ] Upload foto galeri (banyak sekaligus), ubah alt/urutan/publikasi, hapus.
- [ ] Buat dokumentasi → upload sampul → tambah foto → upload video → publish
      → tampil di homepage & detail; hapus dokumentasi membersihkan Storage.
- [ ] Tambah/edit/urutkan/hapus jadwal; perubahan langsung terlihat di homepage.
- [ ] Logout mengembalikan ke halaman login dan rute admin kembali terkunci.
- [ ] Lighthouse (mode produksi): Performa, Aksesibilitas, SEO ≥ 90.

Pengujian browser headless (Playwright) untuk situs publik, login, redirect
admin, header robots, dan alur logout sudah dijalankan pada pengembangan.
Alur CRUD Supabase end-to-end juga sudah diuji terhadap project Supabase
(`npm run supabase:check` lulus): login moderator, upload 2 foto galeri,
edit/urutkan/hapus, buat draft dokumentasi, upload sampul & 2 foto album,
jadikan sampul, upload video recap MP4, publish, cek homepage/detail/sitemap,
tambah/edit/urutkan/hapus jadwal, lalu hapus dokumentasi dan galeri beserta
file di Storage (tabel `media` dan bucket kembali bersih).
