"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import PendingSubmit from "./PendingSubmit";
import { createDocumentationAction } from "@/lib/actions/documentation";
import { slugify } from "@/lib/format";
import { initialFormState } from "@/lib/forms";
import type { DocumentationType } from "@/lib/types";

const TYPE_HINTS: Record<DocumentationType, string> = {
  video:
    "Cocok untuk video recap. Setelah draft dibuat, upload file video MP4/WebM di halaman kelola.",
  album: "Kumpulan foto dari satu sesi lari atau kegiatan.",
  event: "Dokumentasi acara khusus, kolaborasi, atau momen spesial.",
};

function fieldErrorClass(hasError: boolean): string {
  return hasError ? "field border-red-700" : "field";
}

export default function DocumentationCreateForm({
  defaultDate,
}: {
  defaultDate: string;
}) {
  const [state, formAction] = useActionState(
    createDocumentationAction,
    initialFormState,
  );
  // Semua field dikontrol state supaya isian tidak hilang ketika React
  // mereset form setelah percobaan submit yang gagal.
  const [type, setType] = useState<DocumentationType>("album");
  const [date, setDate] = useState(defaultDate);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [summary, setSummary] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-8">
      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="rounded-xl border-2 border-red-700/30 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <section aria-labelledby="info-dasar-title" className="admin-card">
        <h2
          id="info-dasar-title"
          className="font-display text-3xl font-black uppercase italic leading-none"
        >
          Informasi dasar
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Data ini tampil di kartu dokumentasi pada homepage dan halaman detail.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-type" className="field-label">
              Tipe dokumentasi
            </label>
            <select
              id="doc-type"
              name="type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as DocumentationType)
              }
              className={fieldErrorClass(Boolean(errors.type))}
              aria-invalid={Boolean(errors.type)}
              aria-describedby={errors.type ? "doc-type-error" : "doc-type-hint"}
            >
              <option value="album">Album foto</option>
              <option value="video">Video recap</option>
              <option value="event">Event</option>
            </select>
            {errors.type ? (
              <p id="doc-type-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.type}
              </p>
            ) : (
              <p id="doc-type-hint" className="mt-1.5 text-xs leading-relaxed text-muted">
                {TYPE_HINTS[type]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="doc-date" className="field-label">
              Tanggal kegiatan
            </label>
            <input
              id="doc-date"
              name="date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={fieldErrorClass(Boolean(errors.date))}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "doc-date-error" : undefined}
              required
            />
            {errors.date ? (
              <p id="doc-date-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.date}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="doc-title" className="field-label">
              Judul
            </label>
            <input
              id="doc-title"
              name="title"
              type="text"
              value={title}
              onChange={(event) => {
                const value = event.target.value;
                setTitle(value);
                if (!slugTouched) setSlug(slugify(value));
              }}
              maxLength={140}
              placeholder="Contoh: Long Run + Ngopi CFD Sudirman"
              className={fieldErrorClass(Boolean(errors.title))}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "doc-title-error" : undefined}
              autoFocus
              required
            />
            {errors.title ? (
              <p id="doc-title-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="doc-slug" className="field-label">
              Slug URL <span className="font-normal normal-case tracking-normal">(opsional)</span>
            </label>
            <div className="flex items-stretch overflow-hidden rounded-xl border-2 border-ink/20 bg-white focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(215_255_0/0.65)]">
              <span className="hidden items-center border-r-2 border-ink/10 bg-paper px-3.5 text-xs font-medium text-muted sm:inline-flex">
                /dokumentasi/
              </span>
              <input
                id="doc-slug"
                name="slug"
                type="text"
                value={slug}
                onChange={(event) => {
                  const value = event.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-");
                  setSlug(value);
                  setSlugTouched(value.trim().length > 0);
                }}
                maxLength={80}
                placeholder="otomatis-dari-judul"
                className="w-full min-w-0 border-0 bg-transparent px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/60"
                aria-invalid={Boolean(errors.slug)}
                aria-describedby={errors.slug ? "doc-slug-error" : "doc-slug-hint"}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            {errors.slug ? (
              <p id="doc-slug-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.slug}
              </p>
            ) : (
              <p id="doc-slug-hint" className="mt-1.5 text-xs leading-relaxed text-muted">
                Biarkan kosong agar dibuat otomatis dari judul. Huruf kecil, angka,
                dan tanda hubung saja.
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="doc-summary" className="field-label">
              Ringkasan
            </label>
            <textarea
              id="doc-summary"
              name="summary"
              rows={4}
              maxLength={700}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="Ceritakan singkat suasana kegiatan—rute, jumlah peserta, atau momen lucunya."
              className={`${fieldErrorClass(Boolean(errors.summary))} resize-y`}
              aria-invalid={Boolean(errors.summary)}
              aria-describedby={
                errors.summary ? "doc-summary-error" : "doc-summary-hint"
              }
              required
            />
            {errors.summary ? (
              <p id="doc-summary-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.summary}
              </p>
            ) : (
              <p id="doc-summary-hint" className="mt-1.5 text-xs leading-relaxed text-muted">
                Minimal 10 karakter, maksimal 700 karakter. Tampil di kartu dan meta
                deskripsi.
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="doc-video-url" className="field-label">
              URL video eksternal{" "}
              <span className="font-normal normal-case tracking-normal">(opsional)</span>
            </label>
            <input
              id="doc-video-url"
              name="videoUrl"
              type="url"
              inputMode="url"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              placeholder="https://contoh.com/video-recap.mp4"
              className={fieldErrorClass(Boolean(errors.videoUrl))}
              aria-invalid={Boolean(errors.videoUrl)}
              aria-describedby={
                errors.videoUrl ? "doc-video-url-error" : "doc-video-url-hint"
              }
            />
            {errors.videoUrl ? (
              <p id="doc-video-url-error" className="mt-1.5 text-xs font-medium text-red-700">
                {errors.videoUrl}
              </p>
            ) : (
              <p id="doc-video-url-hint" className="mt-1.5 text-xs leading-relaxed text-muted">
                Harus tautan langsung ke file video (.mp4/.webm), bukan halaman
                YouTube atau media sosial. Kalau mau upload video dari perangkat,
                kosongkan saja dan upload di halaman berikutnya.
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="alur-draft-title"
        className="rounded-2xl border-2 border-ink bg-ink p-5 text-paper sm:p-6"
      >
        <h2
          id="alur-draft-title"
          className="font-display text-2xl font-black uppercase italic leading-none text-lime"
        >
          Setelah draft dibuat
        </h2>
        <ol className="mt-4 grid gap-3 text-sm leading-relaxed text-paper/80 sm:grid-cols-3">
          <li className="flex gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
              1
            </span>
            Upload sampul di halaman kelola (wajib sebelum publikasi).
          </li>
          <li className="flex gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
              2
            </span>
            Tambah foto album dan video recap bila ada.
          </li>
          <li className="flex gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-xs font-bold text-ink">
              3
            </span>
            Centang &ldquo;Publikasikan&rdquo; lalu simpan agar tayang di situs.
          </li>
        </ol>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <PendingSubmit
          pendingText="Membuat draft..."
          className="btn btn-primary min-h-12"
        >
          <span>Buat draft &amp; lanjut upload</span>
          <span aria-hidden="true">→</span>
        </PendingSubmit>
        <Link href="/moderator/dokumentasi" className="btn btn-ghost">
          Batal
        </Link>
      </div>
    </form>
  );
}
