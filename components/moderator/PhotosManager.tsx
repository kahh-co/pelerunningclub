"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ImageUploadForm from "./ImageUploadForm";
import {
  addDocumentationPhotoAction,
  moveDocumentationPhotoAction,
  removeDocumentationPhotoAction,
  setDocumentationCoverFromPhotoAction,
  updateDocumentationPhotoAction,
} from "@/lib/actions/documentation";
import type { DocumentationPhoto } from "@/lib/types";

const iconButtonClass =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/15 bg-white text-base font-bold leading-none text-ink transition-colors hover:border-ink hover:bg-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:bg-white";

export default function PhotosManager({
  documentationId,
  photos,
  coverMediaId,
}: {
  documentationId: string;
  photos: DocumentationPhoto[];
  coverMediaId: string | null;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-paper p-4 sm:p-5">
        <h3 className="font-display text-2xl font-black uppercase italic leading-none">
          Tambah foto ke album
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Bisa pilih beberapa foto sekaligus. Urutan bisa diatur setelah foto
          masuk daftar di bawah.
        </p>
        <div className="mt-4">
          <ImageUploadForm
            folder="documentation"
            addLabel="Pilih foto dokumentasi"
            uploadLabel="Tambah ke dokumentasi"
            onUpload={async (upload, alt) => {
              const result = await addDocumentationPhotoAction({
                documentationId,
                upload,
                alt,
              });
              return result.ok
                ? { ok: true }
                : { ok: false, error: result.error };
            }}
          />
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/25 bg-white/60 px-6 py-10 text-center">
          <p className="font-display text-3xl font-black uppercase italic leading-none">
            Belum ada foto.
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Foto yang ditambahkan di sini tampil di halaman dokumentasi. Salah
            satunya bisa dijadikan sampul.
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-3 text-sm text-muted">
            {photos.length} foto · urutan atas tampil lebih dulu di halaman
            dokumentasi
          </p>
          <ol className="space-y-3">
            {photos.map((photo, index) => (
              <li key={photo.id}>
                <DocPhotoRow
                  documentationId={documentationId}
                  photo={photo}
                  index={index}
                  total={photos.length}
                  isCover={photo.mediaId === coverMediaId}
                />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function DocPhotoRow({
  documentationId,
  photo,
  index,
  total,
  isCover,
}: {
  documentationId: string;
  photo: DocumentationPhoto;
  index: number;
  total: number;
  isCover: boolean;
}) {
  const router = useRouter();
  const [alt, setAlt] = useState(photo.alt);
  const [busy, setBusy] = useState<"save" | "move" | "cover" | "delete" | null>(
    null,
  );
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const locked = busy !== null;
  const dirty = alt.trim() !== photo.alt;
  const inputId = `doc-photo-alt-${photo.id}`;

  async function handleSaveAlt() {
    const trimmed = alt.trim();
    if (trimmed.length < 3) {
      setMessage({
        kind: "error",
        text: "Deskripsi foto minimal 3 karakter.",
      });
      return;
    }

    setBusy("save");
    setMessage(null);
    const result = await updateDocumentationPhotoAction({
      documentationId,
      photoId: photo.id,
      alt: trimmed,
    });
    setBusy(null);

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    setAlt(trimmed);
    setMessage({ kind: "success", text: "Deskripsi foto tersimpan." });
    router.refresh();
  }

  async function handleMove(direction: "up" | "down") {
    setBusy("move");
    setMessage(null);
    const result = await moveDocumentationPhotoAction({
      documentationId,
      photoId: photo.id,
      direction,
    });
    setBusy(null);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    router.refresh();
  }

  async function handleSetCover() {
    setBusy("cover");
    setMessage(null);
    const result = await setDocumentationCoverFromPhotoAction({
      documentationId,
      photoId: photo.id,
    });
    setBusy(null);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    setMessage({ kind: "success", text: "Foto dijadikan sampul dokumentasi." });
    router.refresh();
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      isCover
        ? "Hapus foto ini dari daftar dokumentasi? Foto ini sedang dipakai sebagai sampul—sampul tetap tampil sampai diganti atau dihapus di bagian Sampul."
        : "Hapus foto ini dari dokumentasi? Tindakan ini tidak bisa dibatalkan.",
    );
    if (!confirmed) return;

    setBusy("delete");
    setMessage(null);
    const result = await removeDocumentationPhotoAction({
      documentationId,
      photoId: photo.id,
    });
    setBusy(null);
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    router.refresh();
  }

  return (
    <article className="rounded-2xl border-2 border-ink/10 bg-white p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex gap-3 sm:w-44 sm:shrink-0 sm:flex-col">
          <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-ink/5 sm:w-full">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 640px) 176px, 128px"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <span className="inline-flex w-fit items-center rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-lime">
              Foto #{String(index + 1).padStart(2, "0")}
            </span>
            {isCover ? (
              <span className="admin-badge admin-badge-published w-fit">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
                Sampul
              </span>
            ) : null}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <label htmlFor={inputId} className="field-label">
            Deskripsi foto (alt)
          </label>
          <textarea
            id={inputId}
            value={alt}
            onChange={(event) => {
              setAlt(event.target.value);
              setMessage(null);
            }}
            rows={2}
            maxLength={220}
            disabled={locked}
            className="field resize-y"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAlt}
              disabled={locked}
              className="btn btn-primary btn-sm"
            >
              {busy === "save" ? "Menyimpan..." : "Simpan deskripsi"}
            </button>

            {isCover ? (
              <span className="text-xs font-medium text-muted">
                Dipakai sebagai sampul
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSetCover}
                disabled={locked}
                className="btn btn-outline btn-sm"
              >
                {busy === "cover" ? "Memproses..." : "Jadikan sampul"}
              </button>
            )}

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleMove("up")}
                disabled={locked || index === 0}
                aria-label={`Naikkan urutan foto ${index + 1}`}
                title="Naikkan urutan"
                className={iconButtonClass}
              >
                <span aria-hidden="true">↑</span>
              </button>
              <button
                type="button"
                onClick={() => handleMove("down")}
                disabled={locked || index === total - 1}
                aria-label={`Turunkan urutan foto ${index + 1}`}
                title="Turunkan urutan"
                className={iconButtonClass}
              >
                <span aria-hidden="true">↓</span>
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={locked}
                className="btn btn-danger btn-sm ml-1"
              >
                {busy === "delete" ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>

          {dirty && !message ? (
            <p className="mt-2 text-xs font-medium text-muted">
              Ada perubahan deskripsi yang belum disimpan.
            </p>
          ) : null}

          {message ? (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium leading-relaxed ${
                message.kind === "error"
                  ? "bg-red-50 text-red-800"
                  : "bg-lime/50 text-ink"
              }`}
            >
              {message.text}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
