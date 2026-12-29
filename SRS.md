# SRS: Website Komunitas Pelerun Club

**Versi:** 1.0 (draf) · **Tanggal:** 24 Desember 2026 · **Acuan:** PRD Pelerun Club v1.0

## 1. Pendahuluan
Dokumen ini menjelaskan kebutuhan teknis website publik Pelerun Club versi 1. Bahasa antarmuka: Indonesia. Tidak ada akun pengguna.

## 2. Teknologi
| Bagian | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router), React |
| Bahasa | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Font | `next/font/google`: Barlow Condensed (800, 900 italic), Inter (400, 500, 700) |
| Gambar | `next/image` |
| Data | File TypeScript di repositori (tanpa database) |
| Runtime | Node.js 20.9 atau lebih baru |
| Hosting | Vercel (usulan) |

## 3. Rute
| Rute | Isi |
|---|---|
| `/` | Homepage dengan section `#home`, `#jadwal`, `#galeri`, `#dokumentasi`, `#gabung` |
| `/dokumentasi/[slug]` | Detail satu dokumentasi |
| `not-found` | Halaman 404 |

## 4. Struktur proyek
```
app/
  layout.tsx
  page.tsx
  not-found.tsx
  dokumentasi/[slug]/page.tsx
  sitemap.ts
  robots.ts
  globals.css
components/
  Navbar.tsx  Hero.tsx  StepStrip.tsx  ScheduleSection.tsx
  GallerySection.tsx  Lightbox.tsx  DocsSection.tsx
  JoinSection.tsx  Footer.tsx  LogoSlot.tsx
content/
  site.ts  schedule.ts  gallery.ts  documentation.ts
public/images/
```
Komponen dibuat sebagai Server Component, kecuali menu HP dan lightbox (`"use client"`).

## 5. Model data
```ts
type Site = {
  name: string;
  whatsappUrl: string;
  stravaUrl: string;
  instagramUrl?: string;
  logoSrc?: string; // kosong = tampilkan kotak "LOGO"
};

type RunSession = {
  id: string;
  day: string;
  title: string;
  time: string;      // "06:00", WIB
  distance: string;  // "5–8 KM"
  meetingPoint: string;
  mapsUrl?: string;
};

type Photo = { id: string; src: string; alt: string };

type Documentation = {
  slug: string;
  type: "video" | "album" | "event";
  title: string;
  date: string;      // ISO 8601
  cover: string;
  summary: string;
  photos?: Photo[];
  videoUrl?: string;
};
```

## 6. Kebutuhan fungsional
| ID | Kebutuhan | Kriteria diterima |
|---|---|---|
| FR-01 | Navigasi: Homepage, Jadwal Lari, Galeri, Dokumentasi, tombol Gabung Yuk! | Klik menu menggulir ke section terkait |
| FR-02 | Menu HP | Tombol membuka dan menutup menu; bisa dipakai dengan keyboard; menutup setelah tautan dipilih |
| FR-03 | Hero | 3 foto, judul, deskripsi, 2 tombol; di HP tampil 1 foto |
| FR-04 | Strip 4 langkah | Pilih jadwal, datang dan kenalan, lari bareng, ngopi dan upload |
| FR-05 | Jadwal | Data dibaca dari `content/schedule.ts`; jika kosong tampil "Jadwal segera diumumkan" |
| FR-06 | Galeri | Grid responsif; klik membuka lightbox dengan tombol sebelum, sesudah, tutup, dan tombol Esc |
| FR-07 | Daftar dokumentasi | Kartu terurut dari tanggal terbaru |
| FR-08 | Detail dokumentasi | Judul, tanggal, ringkasan, foto atau video; slug tidak dikenal menampilkan 404 |
| FR-09 | Gabung | Tautan WhatsApp dan Strava terbuka di tab baru dengan `rel="noopener noreferrer"` |
| FR-10 | Logo | Kotak "LOGO" sampai `logoSrc` diisi |

## 7. Kebutuhan antarmuka
- Tailwind theme: `lime #D7FF00`, `ink #0D0D0D`, `paper #F5F5F0`, `muted #555555`
- Titik uji lebar: 390, 768, 1024, 1440 px; tanpa gulir horizontal
- Mockup yang disetujui menjadi acuan tata letak

## 8. Kebutuhan non-fungsional
| ID | Kategori | Target |
|---|---|---|
| NFR-01 | Performa | LCP ≤ 2,5 detik, INP ≤ 200 ms, CLS ≤ 0,1 |
| NFR-02 | Render | Halaman dibuat statis saat build |
| NFR-03 | Aksesibilitas | WCAG 2.1 AA: kontras, fokus terlihat, teks alt, area sentuh ≥ 44 px |
| NFR-04 | SEO | Metadata, Open Graph, sitemap, robots |
| NFR-05 | Keamanan | HTTPS; tidak ada data rahasia di kode klien |
| NFR-06 | Privasi | Foto anggota tampil dengan izin; ada kontak untuk permintaan hapus |
| NFR-07 | Peramban | Dua versi terbaru Chrome, Safari, Firefox, Edge |

## 9. Pengujian
- `npm run lint`, pemeriksaan tipe (`tsc --noEmit`), dan `npm run build` lulus tanpa error
- Uji manual FR-01 sampai FR-10 di HP dan desktop
- Lighthouse: Performa, Aksesibilitas, SEO ≥ 90

## 10. Kebutuhan konten sebelum rilis
Logo, foto, titik kumpul, jadwal yang sudah dikonfirmasi, tautan WhatsApp dan Strava, judul dan tanggal dokumentasi, domain.