import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import DocTypeBadge from "@/components/DocTypeBadge";
import Lightbox from "@/components/Lightbox";
import { site } from "@/content/site";
import {
  getPublishedDocumentationBySlug,
  getPublishedDocumentationSummaries,
} from "@/lib/data/public";
import {
  documentationTypeLabel,
  formatDocumentationDate,
} from "@/lib/format";

type DocumentationPageProps = {
  params: Promise<{ slug: string }>;
};

/** Slug baru langsung bisa dibuka tanpa build ulang; slug asing menjadi 404 (FR-08). */
export const dynamicParams = true;

export async function generateStaticParams() {
  const items = await getPublishedDocumentationSummaries();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: DocumentationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedDocumentationBySlug(slug);

  if (!item) {
    return {
      title: "Dokumentasi tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const path = `/dokumentasi/${item.slug}`;
  const title = item.title;
  const description = item.summary;
  const coverAlt = `Sampul dokumentasi ${item.title}`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "article",
      locale: "id_ID",
      siteName: site.name,
      url: path,
      title: `${title} | ${site.name}`,
      description,
      publishedTime: new Date(`${item.date}T00:00:00Z`).toISOString(),
      images: [
        {
          url: item.cover,
          width: 1200,
          height: 800,
          alt: coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [
        {
          url: item.cover,
          alt: coverAlt,
        },
      ],
    },
  };
}

export default async function DocumentationDetailPage({
  params,
}: DocumentationPageProps) {
  const { slug } = await params;
  const item = await getPublishedDocumentationBySlug(slug);

  if (!item) {
    notFound();
  }

  const dateText = formatDocumentationDate(item.date);
  const typeLabel = documentationTypeLabel[item.type];
  const photos = item.photos;
  const hasPhotos = photos.length > 0;
  // Video recap tampil selama dokumentasi punya video (upload atau URL),
  // apa pun tipenya—moderator bisa upload video ke album/event juga.
  const hasVideo = Boolean(item.videoUrl);
  const videoMime =
    item.videoUrl && /\.webm(\?|#|$)/i.test(item.videoUrl)
      ? "video/webm"
      : "video/mp4";

  return (
    <article className="bg-ink">
      <header className="relative overflow-hidden bg-ink text-paper">
        <div
          aria-hidden="true"
          className="pattern-dots-lime pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative mx-auto max-w-[1280px] px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10 lg:pb-20">
          <Link
            href="/#dokumentasi"
            className="inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium text-paper/75 transition-colors hover:text-lime"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M19 12H5" />
              <path d="M11 6l-6 6 6 6" />
            </svg>
            Semua dokumentasi
          </Link>

          <div className="mt-6 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <DocTypeBadge type={item.type} />
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-lime"
              />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-paper/70">
                <span className="sr-only">Tipe: {typeLabel}. </span>
                <time dateTime={item.date}>{dateText}</time>
              </p>
            </div>

            <h1 className="mt-5 text-balance font-display text-[clamp(2.9rem,7.5vw,5.75rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em] text-paper">
              {item.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/75 sm:text-lg">
              {item.summary}
            </p>
          </div>
        </div>
      </header>

      <div className="bg-paper text-ink">
        <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14">
          {hasVideo && item.videoUrl ? (
            <figure className="overflow-hidden rounded-[24px] border-2 border-ink bg-ink shadow-[8px_8px_0_0_var(--color-lime)] sm:rounded-[32px] sm:shadow-[10px_10px_0_0_var(--color-lime)]">
              <video
                controls
                playsInline
                preload="metadata"
                poster={item.cover}
                className="aspect-video h-auto w-full bg-ink"
              >
                <source src={item.videoUrl} type={videoMime} />
                Browser kamu belum mendukung pemutar video.{" "}
                <a
                  href={item.videoUrl}
                  className="font-bold underline underline-offset-4"
                >
                  Buka video recap
                </a>
                .
              </video>
            </figure>
          ) : (
            <figure className="overflow-hidden rounded-[24px] border-2 border-ink bg-ink shadow-[8px_8px_0_0_var(--color-lime)] sm:rounded-[32px] sm:shadow-[10px_10px_0_0_var(--color-lime)]">
              <div className="relative aspect-[3/2] w-full">
                <Image
                  src={item.cover}
                  alt={`Sampul dokumentasi ${item.title}`}
                  fill
                  preload
                  sizes="(min-width: 1280px) 1216px, 94vw"
                  className="object-cover"
                />
              </div>
            </figure>
          )}

          {hasPhotos ? (
            <section
              aria-labelledby="foto-dokumentasi"
              className="mt-12 sm:mt-16"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
                    Dokumentasi foto
                  </p>
                  <h2
                    id="foto-dokumentasi"
                    className="mt-2 font-display text-4xl font-black uppercase italic leading-none sm:text-5xl"
                  >
                    {hasVideo
                      ? "Cuplikan di video"
                      : item.type === "album"
                        ? "Isi album"
                        : "Suasana acara"}
                  </h2>
                </div>
                <p className="text-sm font-medium text-muted">
                  {photos.length} foto · klik untuk memperbesar
                </p>
              </div>

              <div className="mt-6">
                <Lightbox photos={photos} title={`Album ${item.title}`} />
              </div>
            </section>
          ) : !hasVideo ? (
            <div className="rounded-[24px] border-2 border-dashed border-ink/25 px-6 py-12 text-center">
              <p className="font-display text-3xl font-black uppercase italic leading-none">
                Foto menyusul, sabar ya.
              </p>
            </div>
          ) : null}

          <div className="mt-12 flex flex-col gap-6 rounded-[28px] border-2 border-ink bg-lime p-6 sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
                Sesi berikutnya
              </p>
              <p className="mt-2 font-display text-3xl font-black uppercase italic leading-[0.9] sm:text-4xl">
                Mau ikut kebagian foto?
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/#jadwal"
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ink bg-paper px-5 py-2.5 font-display text-xl font-extrabold uppercase italic leading-none text-ink transition-colors hover:bg-ink hover:text-lime"
              >
                Lihat Jadwal
              </Link>
              <Link
                href="/#gabung"
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ink bg-ink px-5 py-2.5 font-display text-xl font-extrabold uppercase italic leading-none text-lime transition-colors hover:bg-paper hover:text-ink"
              >
                Gabung Yuk!
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
