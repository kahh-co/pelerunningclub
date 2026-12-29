import type { Metadata } from "next";
import Link from "next/link";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import CoverManager from "@/components/moderator/CoverManager";
import DeleteDocumentationButton from "@/components/moderator/DeleteDocumentationButton";
import DocumentationMetadataForm from "@/components/moderator/DocumentationMetadataForm";
import PhotosManager from "@/components/moderator/PhotosManager";
import SetupNotice, { LoadErrorNotice } from "@/components/moderator/SetupNotice";
import VideoManager from "@/components/moderator/VideoManager";
import { getDocumentationAdmin } from "@/lib/data/admin";
import {
  documentationTypeLabel,
  formatAdminDate,
} from "@/lib/format";
import { describeError } from "@/lib/forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { DocumentationDetail } from "@/lib/types";

export const metadata: Metadata = {
  title: "Kelola Dokumentasi",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type DocumentationDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string | string[] }>;
};

export default async function DocumentationDetailPage({
  params,
  searchParams,
}: DocumentationDetailPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const isNew = query.baru === "1";
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <>
        <AdminPageHeader
          backHref="/moderator/dokumentasi"
          backLabel="Semua dokumentasi"
          eyebrow="Dokumentasi"
          title="Kelola Dokumentasi"
        />
        <SetupNotice />
      </>
    );
  }

  let doc: DocumentationDetail | null = null;
  let loadError: string | null = null;

  if (!UUID_PATTERN.test(id)) {
    doc = null;
  } else {
    try {
      doc = await getDocumentationAdmin(id);
    } catch (error) {
      console.error("[moderator] get documentation:", error);
      loadError = describeError(error, "Gagal memuat dokumentasi.");
    }
  }

  if (loadError) {
    return (
      <>
        <AdminPageHeader
          backHref="/moderator/dokumentasi"
          backLabel="Semua dokumentasi"
          eyebrow="Dokumentasi"
          title="Kelola Dokumentasi"
        />
        <LoadErrorNotice message={loadError} />
      </>
    );
  }

  if (!doc) {
    return (
      <>
        <AdminPageHeader
          backHref="/moderator/dokumentasi"
          backLabel="Semua dokumentasi"
          eyebrow="Dokumentasi"
          title="Tidak ditemukan"
        />
        <div className="rounded-[24px] border-2 border-dashed border-ink/25 bg-white/60 px-6 py-12 text-center">
          <p className="font-display text-3xl font-black uppercase italic leading-none">
            Dokumentasi ini nggak ada.
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Mungkin sudah dihapus, atau tautannya salah. Balik ke daftar untuk
            memilih dokumentasi lain.
          </p>
          <Link href="/moderator/dokumentasi" className="btn btn-primary mt-6">
            Ke daftar dokumentasi
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminPageHeader
        backHref="/moderator/dokumentasi"
        backLabel="Semua dokumentasi"
        eyebrow={`Dokumentasi · ${doc.isPublished ? "Tayang" : "Draft"}`}
        title={doc.title}
        description={`Tipe ${documentationTypeLabel[doc.type]} · Dibuat ${formatAdminDate(doc.createdAt)} · Terakhir diubah ${formatAdminDate(doc.updatedAt)}`}
        actions={
          doc.isPublished ? (
            <Link
              href={`/dokumentasi/${doc.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Lihat di situs
              <span aria-hidden="true">↗</span>
            </Link>
          ) : null
        }
      />

      {isNew ? (
        <div
          role="status"
          className="mb-6 rounded-2xl border-2 border-ink bg-ink px-4 py-4 text-sm leading-relaxed text-paper sm:px-5"
        >
          <p className="font-display text-2xl font-black uppercase italic leading-none text-lime">
            Draft berhasil dibuat!
          </p>
          <p className="mt-2 text-paper/80">
            Sekarang upload <strong className="text-paper">sampul</strong>{" "}
            terlebih dahulu, lalu tambahkan foto atau video. Setelah itu centang{" "}
            <strong className="text-paper">Publikasikan</strong> di bagian
            Informasi dasar dan simpan.
          </p>
        </div>
      ) : null}

      <div className="space-y-6">
        <section aria-labelledby="info-dasar-title" className="admin-card">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                Detail
              </p>
              <h2
                id="info-dasar-title"
                className="mt-1 font-display text-3xl font-black uppercase italic leading-none"
              >
                Informasi dasar
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Judul, tanggal, ringkasan, dan status publikasi. Perubahan baru
                tampil di situs setelah tombol simpan ditekan.
              </p>
            </div>
            <span
              className={`admin-badge ${
                doc.isPublished
                  ? "admin-badge-published"
                  : "admin-badge-draft"
              }`}
            >
              {doc.isPublished ? "Tayang di situs" : "Draft"}
            </span>
          </div>
          <DocumentationMetadataForm doc={doc} />
        </section>

        <section aria-labelledby="sampul-title" className="admin-card">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                Media
              </p>
              <h2
                id="sampul-title"
                className="mt-1 font-display text-3xl font-black uppercase italic leading-none"
              >
                Sampul
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Sampul tampil di kartu dokumentasi pada homepage, jadi poster
                video, dan gambar pratinjau saat tautan dibagikan.
              </p>
            </div>
            <span
              className={`admin-badge ${
                doc.cover ? "admin-badge-published" : "admin-badge-draft"
              }`}
            >
              {doc.cover ? "Sampul siap" : "Wajib untuk publikasi"}
            </span>
          </div>
          <CoverManager
            documentationId={doc.id}
            cover={doc.cover}
            isPublished={doc.isPublished}
          />
        </section>

        <section aria-labelledby="foto-album-title" className="admin-card">
          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
              Media
            </p>
            <h2
              id="foto-album-title"
              className="mt-1 font-display text-3xl font-black uppercase italic leading-none"
            >
              Foto album
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Foto yang tampil di halaman detail dokumentasi. Kamu bisa memilih
              salah satunya sebagai sampul.
            </p>
          </div>
          <PhotosManager
            documentationId={doc.id}
            photos={doc.photos}
            coverMediaId={doc.cover?.mediaId ?? null}
          />
        </section>

        <section aria-labelledby="video-recap-title" className="admin-card">
          <div className="mb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
              Media
            </p>
            <h2
              id="video-recap-title"
              className="mt-1 font-display text-3xl font-black uppercase italic leading-none"
            >
              Video recap
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Upload video MP4/WebM kalau dokumentasi ini punya video recap.
              Video terupload akan dipakai menggantikan URL video eksternal.
            </p>
          </div>
          <VideoManager documentationId={doc.id} video={doc.video} />
        </section>

        <section
          aria-labelledby="hapus-dokumentasi-title"
          className="rounded-2xl border-2 border-red-700/30 bg-red-50 p-5 sm:p-6"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-700">
            Zona berbahaya
          </p>
          <h2
            id="hapus-dokumentasi-title"
            className="mt-1 font-display text-3xl font-black uppercase italic leading-none text-red-900"
          >
            Hapus dokumentasi
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-red-900/80">
            Menghapus dokumentasi akan menghapus sampul, seluruh foto, dan video
            upload miliknya secara permanen—termasuk file di Storage.
          </p>
          <div className="mt-4">
            <DeleteDocumentationButton id={doc.id} title={doc.title} />
          </div>
        </section>
      </div>
    </>
  );
}
