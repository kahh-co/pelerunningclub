# PRD: Website Komunitas Pelerun Club

**Versi:** 1.0 (draf) · **Tanggal:** 24 Desember 2026 · **Framework:** Next.js

## 1. Ringkasan
Website satu halaman untuk komunitas lari Pelerun Club: memperkenalkan komunitas, menampilkan jadwal lari, galeri dan dokumentasi, serta mengajak pengunjung bergabung.

## 2. Masalah
Informasi jadwal, foto kegiatan, dan cara bergabung perlu berada di satu tempat resmi yang mudah dibagikan.

## 3. Tujuan
1. Pengunjung baru memahami komunitas ini dari layar pertama.
2. Anggota dan calon anggota menemukan jadwal minggu ini dengan cepat.
3. Pengunjung bisa bergabung lewat WhatsApp atau Strava dalam satu klik.
4. Kegiatan komunitas terdokumentasi.

## 4. Target pengguna
| Persona | Kebutuhan |
|---|---|
| Pelari pemula | Merasa diterima, tahu jarak dan tempat kumpul |
| Anggota aktif | Cek jadwal, cari foto kegiatan |
| Pengurus | Memperbarui jadwal dan dokumentasi |

## 5. Ruang lingkup

### Masuk versi 1
| Menu | Isi | Prioritas |
|---|---|---|
| Homepage | 3 foto utama, judul, deskripsi, tombol "Gabung Yuk!" dan "Lihat Jadwal", strip 4 langkah | Wajib |
| Jadwal Lari | Kartu jadwal: hari, nama sesi, jam, jarak, titik kumpul | Wajib |
| Galeri | Grid foto, bisa diperbesar | Wajib |
| Dokumentasi | Kartu recap (video, album, event) dan halaman detail | Penting |
| Gabung Yuk! | Tautan grup WhatsApp dan Strava | Wajib |

### Tidak masuk versi 1
Login anggota, pendaftaran dan pembayaran event, toko merch, leaderboard, integrasi data Strava, panel admin.

## 6. User story
- Sebagai pengunjung, saya ingin tahu jadwal terdekat agar bisa ikut lari.
- Sebagai pemula, saya ingin tahu cara bergabung tanpa membuat akun.
- Sebagai anggota, saya ingin melihat foto kegiatan yang saya ikuti.
- Sebagai pengurus, saya ingin mengubah jadwal tanpa mengubah desain.

## 7. Arah desain
- **Warna:** Lime `#D7FF00`, Hitam `#0D0D0D`, Off White `#F5F5F0`, Abu `#757575` (untuk dekorasi; teks kecil memakai `#555555` di latar terang)
- **Font:** Barlow Condensed Italic (judul), Inter (teks)
- **Logo:** dikosongkan dulu, disediakan tempatnya di header dan footer
- **Karakter:** playful, absurd, experimental
- **Acuan:** mockup desktop dan HP yang sudah disetujui; referensi susunan: run-club.app/partners

## 8. Tagline
- "Lari dulu, gaya belakangan."
- "Just run bro!"
- "Bukti kita beneran lari"
- "Udah, gabung aja."
- "Run for fun. We run together."

## 9. Ukuran keberhasilan
Target angka ditentukan pengurus: [TARGET].
- Klik tombol gabung WhatsApp dan Strava
- Jumlah pengunjung per bulan
- Anggota baru yang menyebut website sebagai sumbernya

## 10. Tahapan
1. Siapkan konten: logo, foto, lokasi, tautan
2. Bangun halaman utama
3. Galeri dan dokumentasi
4. Uji di HP dan desktop
5. Rilis

## 11. Risiko dan hal yang belum diputuskan
| Hal | Tindakan |
|---|---|
| Jadwal tidak diperbarui | Tunjuk satu pengurus penanggung jawab |
| Foto anggota tampil tanpa izin | Minta persetujuan, sediakan kontak untuk hapus foto |
| Jadwal, jam, dan jarak masih contoh | Konfirmasi sebelum rilis |
| Lokasi, domain, tautan grup belum ada | [ISI] |
| Nama "Pelerun Club" atau "Runningverse" | Tetapkan sebelum membeli domain |

## 12. Rencana lanjutan (versi 2)
Panel admin atau CMS, RSVP per sesi lari, merch, pace group.