import type { Metadata } from "next";
import Link from "next/link";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import SetupNotice, { LoadErrorNotice } from "@/components/moderator/SetupNotice";
import { getDashboardStats, type DashboardStats } from "@/lib/data/admin";
import { describeError } from "@/lib/forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Ringkasan",
};

const quickLinks = [
  {
    href: "/moderator/galeri",
    label: "Kelola Galeri",
    description: "Upload dan atur foto yang tampil di bagian Galeri homepage.",
  },
  {
    href: "/moderator/dokumentasi",
    label: "Kelola Dokumentasi",
    description: "Tulis cerita kegiatan, album foto, sampul, dan video recap.",
  },
  {
    href: "/moderator/jadwal",
    label: "Edit Jadwal Lari",
    description: "Tambah, ubah, urutkan, atau sembunyikan sesi lari mingguan.",
  },
];

export default async function ModeratorDashboardPage() {
  let stats: DashboardStats | null = null;
  let loadError: string | null = null;
  const configured = isSupabaseConfigured();

  if (configured) {
    try {
      stats = await getDashboardStats();
    } catch (error) {
      console.error("[moderator] dashboard stats:", error);
      loadError = describeError(error, "Gagal memuat ringkasan data.");
    }
  }

  const cards = stats
    ? [
        {
          href: "/moderator/galeri",
          label: "Galeri",
          total: stats.gallery,
          published: stats.galleryPublished,
          unit: "foto",
        },
        {
          href: "/moderator/dokumentasi",
          label: "Dokumentasi",
          total: stats.documentation,
          published: stats.documentationPublished,
          unit: "cerita",
        },
        {
          href: "/moderator/jadwal",
          label: "Jadwal",
          total: stats.schedule,
          published: stats.schedulePublished,
          unit: "sesi",
        },
      ]
    : [];

  return (
    <>
      <AdminPageHeader
        eyebrow="Panel Moderator"
        title="Ringkasan"
        description="Semua yang tampil di situs publik bisa diatur dari sini. Pilih bagian yang mau diperbarui."
        actions={
          <Link href="/" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
            Buka situs
            <span aria-hidden="true">↗</span>
          </Link>
        }
      />

      {!configured ? (
        <SetupNotice />
      ) : loadError ? (
        <LoadErrorNotice message={loadError} />
      ) : (
        <>
          <section aria-label="Jumlah konten" className="grid gap-4 sm:grid-cols-3">
            {cards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="admin-card group transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--color-ink)]"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                  {card.label}
                </p>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-6xl font-black italic leading-none">
                    {card.published}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                    tayang
                  </span>
                </p>
                <p className="mt-3 text-sm text-muted">
                  dari total {card.total} {card.unit}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline decoration-lime decoration-4 underline-offset-4 group-hover:decoration-ink">
                  Kelola
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </span>
              </Link>
            ))}
          </section>

          <section aria-labelledby="pintasan-title" className="mt-8">
            <h2
              id="pintasan-title"
              className="font-display text-3xl font-black uppercase italic leading-none"
            >
              Mau update apa?
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {quickLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col rounded-2xl border-2 border-ink/10 bg-white p-5 transition-colors hover:border-ink"
                >
                  <span className="font-display text-2xl font-black uppercase italic leading-none">
                    {item.label}
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      <section
        aria-labelledby="panduan-title"
        className="mt-8 rounded-[24px] border-2 border-ink bg-ink p-5 text-paper sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-9 items-center justify-center rounded-full bg-lime font-display text-xl font-black italic text-ink"
          >
            !
          </span>
          <h2
            id="panduan-title"
            className="font-display text-3xl font-black uppercase italic leading-none text-lime"
          >
            Panduan singkat
          </h2>
        </div>
        <ul className="mt-5 grid gap-4 text-sm leading-relaxed text-paper/80 md:grid-cols-3">
          <li className="rounded-2xl border border-paper/15 bg-paper/[0.04] p-4">
            <p className="font-bold text-paper">Alur dokumentasi</p>
            <p className="mt-1.5">
              Buat draft → upload sampul → tambah foto dan video → centang
              &ldquo;Publikasikan&rdquo; lalu simpan. Draft tidak tampil di situs.
            </p>
          </li>
          <li className="rounded-2xl border border-paper/15 bg-paper/[0.04] p-4">
            <p className="font-bold text-paper">Foto otomatis diringankan</p>
            <p className="mt-1.5">
              Foto JPG/PNG/WebP dikonversi ke WebP (maks. 2560 px) di browser
              sebelum diunggah. Metadata lokasi/EXIF ikut terhapus.
            </p>
          </li>
          <li className="rounded-2xl border border-paper/15 bg-paper/[0.04] p-4">
            <p className="font-bold text-paper">Video</p>
            <p className="mt-1.5">
              Upload video MP4/WebM maksimal 100 MB per file. Jangan tutup halaman
              selama proses upload video berlangsung.
            </p>
          </li>
        </ul>
      </section>
    </>
  );
}
