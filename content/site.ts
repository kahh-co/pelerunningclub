/**
 * Konfigurasi utama Pelerun Club.
 *
 * Catatan sebelum rilis:
 * - Ganti `whatsappUrl`, `stravaUrl`, `instagramUrl`, dan `contactEmail`
 *   dengan tautan resmi pengurus (di PRD masih berstatus [ISI]).
 * - `logoSrc` memakai emblem Pelerun (`public/images/logo.svg`, disalin dari
 *   `foto/pelerun-emblem.svg`). Kosongkan untuk kembali menampilkan kotak "LOGO".
 */
export type Site = {
  name: string;
  whatsappUrl: string;
  stravaUrl: string;
  instagramUrl?: string;
  logoSrc?: string;
  tagline: string;
  description: string;
  contactEmail: string;
};

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

/** URL kanonis situs. Ganti lewat env NEXT_PUBLIC_SITE_URL saat domain sudah final. */
export const siteUrl = (rawSiteUrl || "https://pelerun.club").replace(/\/+$/, "");

export const site: Site = {
  name: "Pelerun Club",
  tagline: "Lari dulu, gaya belakangan.",
  description:
    "Komunitas lari santai untuk semua pace. Nggak perlu cepat, nggak perlu jago—datang, lari bareng, lalu ngopi. Just run bro!",
  // [ISI] Tautan grup WhatsApp resmi. Nomor di bawah masih contoh.
  whatsappUrl:
    "https://wa.me/6280000000000?text=Halo%20Pelerun%20Club%2C%20aku%20mau%20ikut%20lari%20bareng!",
  // [ISI] Tautan klub Strava resmi.
  stravaUrl: "https://www.strava.com/clubs/pelerun-club",
  // [ISI] Akun Instagram resmi (opsional, hapus properti ini jika belum ada).
  instagramUrl: "https://www.instagram.com/pelerunclub",
  logoSrc: "/images/logo.svg",
  contactEmail: "halo@pelerun.club",
};
