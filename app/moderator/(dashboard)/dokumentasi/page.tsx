import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import SetupNotice, { LoadErrorNotice } from "@/components/moderator/SetupNotice";
import { listDocumentationAdmin } from "@/lib/data/admin";
import {
  documentationTypeLabel,
  formatAdminDate,
  formatDocumentationDate,
} from "@/lib/format";
import { describeError } from "@/lib/forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { DocumentationDetail } from "@/lib/types";

export const metadata: Metadata = {
  title: "Dokumentasi",
};

export default async function ModeratorDocumentationPage() {
  const configured = isSupabaseConfigured();
  let items: DocumentationDetail[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      items = await listDocumentationAdmin();
    } catch (error) {
      console.error("[moderator] list documentation:", error);
      loadError = describeError(error, "Gagal memuat daftar dokumentasi.");
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Konten Publik"
        title="Dokumentasi"
        description="Cerita kegiatan, album foto, dan video recap Pelerun Club. Buat draft dulu, lengkapi media, lalu publikasikan."
        actions={
          configured ? (
            <Link href="/moderator/dokumentasi/baru" className="btn btn-primary">
              <span aria-hidden="true">+</span>
              Tambah dokumentasi
            </Link>
          ) : null
        }
      />

      {!configured ? (
        <SetupNotice />
      ) : loadError ? (
        <LoadErrorNotice message={loadError} />
      ) : items.length === 0 ? (
        <div className="rounded-[24px] border-2 border-dashed border-ink/25 bg-white/60 px-6 py-14 text-center">
          <p className="font-display text-4xl font-black uppercase italic leading-none">
            Belum ada dokumentasi.
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Mulai dari satu cerita kegiatan. Setelah draft dibuat, upload sampul
            dan foto, lalu publikasikan supaya tampil di homepage.
          </p>
          <Link
            href="/moderator/dokumentasi/baru"
            className="btn btn-primary mt-6"
          >
            <span aria-hidden="true">+</span>
            Buat dokumentasi pertama
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((doc) => (
            <li key={doc.id}>
              <article className="admin-card flex flex-col gap-4 overflow-hidden p-0 sm:flex-row">
                <div className="relative aspect-[3/2] w-full shrink-0 bg-ink/5 sm:w-52">
                  {doc.cover ? (
                    <Image
                      src={doc.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 208px, 92vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center p-4 text-center text-xs font-medium text-muted">
                      Belum ada sampul
                    </div>
                  )}
                  <span
                    className={`admin-badge absolute left-3 top-3 ${
                      doc.isPublished
                        ? "admin-badge-published"
                        : "admin-badge-draft"
                    }`}
                  >
                    {doc.isPublished ? "Tayang" : "Draf"}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col p-4 sm:py-4 sm:pl-1 sm:pr-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="admin-badge admin-badge-draft">
                      {documentationTypeLabel[doc.type]}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                      <time dateTime={doc.date}>
                        {formatDocumentationDate(doc.date)}
                      </time>
                    </span>
                  </div>

                  <h2 className="mt-2 break-words font-display text-3xl font-black uppercase italic leading-[0.95]">
                    {doc.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">
                    {doc.summary}
                  </p>
                  <p className="mt-3 break-all text-xs leading-relaxed text-muted">
                    <span className="font-mono">/dokumentasi/{doc.slug}</span>
                    <span aria-hidden="true"> · </span>
                    {doc.photos.length} foto
                    <span aria-hidden="true"> · </span>
                    {doc.video
                      ? "video terupload"
                      : doc.videoUrl
                        ? "URL video eksternal"
                        : "tanpa video"}
                    <span aria-hidden="true"> · </span>
                    Diubah {formatAdminDate(doc.updatedAt)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/moderator/dokumentasi/${doc.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      Kelola dokumentasi
                    </Link>
                    {doc.isPublished ? (
                      <Link
                        href={`/dokumentasi/${doc.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        Lihat di situs
                        <span aria-hidden="true">↗</span>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
