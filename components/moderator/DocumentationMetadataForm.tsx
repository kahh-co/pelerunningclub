"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import PendingSubmit from "./PendingSubmit";
import {
  checkedValue,
  textValue,
  useAttemptedFormAction,
} from "./useAttemptedFormAction";
import { updateDocumentationAction } from "@/lib/actions/documentation";
import { documentationTypeLabel } from "@/lib/format";
import type { DocumentationDetail, DocumentationType } from "@/lib/types";

const DOC_TYPES: DocumentationType[] = ["album", "video", "event"];

function errorText(id: string, message: string | undefined) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-700">
      {message}
    </p>
  );
}

export default function DocumentationMetadataForm({
  doc,
}: {
  doc: DocumentationDetail;
}) {
  const router = useRouter();
  const { state, formAction } = useAttemptedFormAction(
    updateDocumentationAction,
  );
  const errors = state.fieldErrors ?? {};
  const hasCover = Boolean(doc.cover);
  const submitted = state.values;

  // Setelah submit, tampilkan nilai yang dikirim/dinormalisasi server;
  // sebelum itu pakai data dokumentasi dari server.
  const type = textValue(submitted, "type", doc.type) as DocumentationType;
  const date = textValue(submitted, "date", doc.date);
  const title = textValue(submitted, "title", doc.title);
  const slug = textValue(submitted, "slug", doc.slug);
  const summary = textValue(submitted, "summary", doc.summary);
  const videoUrl = textValue(submitted, "videoUrl", doc.videoUrl ?? "");
  const isPublished = checkedValue(submitted, "isPublished", doc.isPublished);

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  return (
    <form
      key={state.attempt}
      action={formAction}
      noValidate
      className="space-y-6"
    >
      <input type="hidden" name="id" value={doc.id} />

      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="rounded-xl border-2 border-red-700/30 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p
          role="status"
          className="rounded-xl border-2 border-ink/15 bg-lime/50 px-4 py-3 text-sm font-medium leading-relaxed text-ink"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="meta-type" className="field-label">
            Tipe dokumentasi
          </label>
          <select
            id="meta-type"
            name="type"
            defaultValue={type}
            className={errors.type ? "field border-red-700" : "field"}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? "meta-type-error" : undefined}
          >
            {DOC_TYPES.map((option) => (
              <option key={option} value={option}>
                {documentationTypeLabel[option]}
              </option>
            ))}
          </select>
          {errorText("meta-type-error", errors.type)}
        </div>

        <div>
          <label htmlFor="meta-date" className="field-label">
            Tanggal kegiatan
          </label>
          <input
            id="meta-date"
            name="date"
            type="date"
            defaultValue={date}
            className={errors.date ? "field border-red-700" : "field"}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "meta-date-error" : undefined}
            required
          />
          {errorText("meta-date-error", errors.date)}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="meta-title" className="field-label">
            Judul
          </label>
          <input
            id="meta-title"
            name="title"
            type="text"
            defaultValue={title}
            maxLength={140}
            className={errors.title ? "field border-red-700" : "field"}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "meta-title-error" : undefined}
            required
          />
          {errorText("meta-title-error", errors.title)}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="meta-slug" className="field-label">
            Slug URL
          </label>
          <div className="flex items-stretch overflow-hidden rounded-xl border-2 border-ink/20 bg-white focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(215_255_0/0.65)]">
            <span className="hidden items-center border-r-2 border-ink/10 bg-paper px-3.5 text-xs font-medium text-muted sm:inline-flex">
              /dokumentasi/
            </span>
            <input
              id="meta-slug"
              name="slug"
              type="text"
              defaultValue={slug}
              maxLength={80}
              className="w-full min-w-0 border-0 bg-transparent px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/60"
              aria-invalid={Boolean(errors.slug)}
              aria-describedby={errors.slug ? "meta-slug-error" : "meta-slug-hint"}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {errorText("meta-slug-error", errors.slug) ?? (
            <p
              id="meta-slug-hint"
              className="mt-1.5 text-xs leading-relaxed text-muted"
            >
              Alamat publik:{" "}
              <span className="font-mono text-ink">
                /dokumentasi/{slug || doc.slug}
              </span>
              . Huruf kecil, angka, dan tanda hubung saja. Kosongkan untuk
              membuat ulang otomatis dari judul.
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="meta-summary" className="field-label">
            Ringkasan
          </label>
          <textarea
            id="meta-summary"
            name="summary"
            rows={4}
            defaultValue={summary}
            maxLength={700}
            className={`${errors.summary ? "border-red-700 " : ""}field resize-y`}
            aria-invalid={Boolean(errors.summary)}
            aria-describedby={errors.summary ? "meta-summary-error" : undefined}
            required
          />
          {errorText("meta-summary-error", errors.summary)}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="meta-video-url" className="field-label">
            URL video eksternal{" "}
            <span className="font-normal normal-case tracking-normal">
              (opsional)
            </span>
          </label>
          <input
            id="meta-video-url"
            name="videoUrl"
            type="url"
            inputMode="url"
            defaultValue={videoUrl}
            placeholder="https://contoh.com/video-recap.mp4"
            className={errors.videoUrl ? "field border-red-700" : "field"}
            aria-invalid={Boolean(errors.videoUrl)}
            aria-describedby={
              errors.videoUrl ? "meta-video-url-error" : "meta-video-url-hint"
            }
          />
          {errorText("meta-video-url-error", errors.videoUrl) ?? (
            <p
              id="meta-video-url-hint"
              className="mt-1.5 text-xs leading-relaxed text-muted"
            >
              Harus tautan langsung ke file video (.mp4/.webm), bukan halaman
              YouTube atau media sosial. Kalau video sudah diupload di bagian
              Video, video upload yang dipakai di situs.
            </p>
          )}
        </div>
      </div>

      <fieldset className="rounded-2xl border-2 border-ink/10 bg-paper p-4">
        <legend className="px-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">
          Publikasi
        </legend>
        <label
          className={`flex items-start gap-3 ${
            hasCover ? "cursor-pointer" : "cursor-not-allowed"
          }`}
        >
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked={isPublished}
            disabled={!hasCover}
            className="mt-0.5 size-5 shrink-0 accent-[#0d0d0d] disabled:opacity-50"
            aria-describedby="meta-publish-hint"
          />
          <span>
            <span className="block text-sm font-bold text-ink">
              Publikasikan dokumentasi
            </span>
            <span
              id="meta-publish-hint"
              className="mt-1 block text-xs leading-relaxed text-muted"
            >
              {doc.isPublished
                ? `Saat ini tayang di situs publik sebagai ${documentationTypeLabel[doc.type]}. Hilangkan centang lalu simpan untuk menariknya kembali menjadi draft.`
                : hasCover
                  ? "Centang lalu simpan agar dokumentasi tampil di homepage dan bisa dibuka lewat tautan publiknya."
                  : "Sampul belum ada. Upload sampul terlebih dahulu supaya dokumentasi bisa dipublikasikan."}
            </span>
          </span>
        </label>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <PendingSubmit pendingText="Menyimpan..." className="btn btn-primary min-h-12">
          Simpan perubahan
        </PendingSubmit>
        {doc.isPublished ? (
          <Link
            href={`/dokumentasi/${doc.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline min-h-12"
          >
            Lihat di situs
            <span aria-hidden="true">↗</span>
          </Link>
        ) : null}
      </div>
    </form>
  );
}
