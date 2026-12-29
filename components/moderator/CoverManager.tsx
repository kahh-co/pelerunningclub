"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import {
  clearDocumentationCoverAction,
  setDocumentationCoverAction,
} from "@/lib/actions/documentation";
import { formatBytes } from "@/lib/format";
import type { DocumentationDetail } from "@/lib/types";
import { uploadImageFile } from "@/lib/upload/client";
import { ACCEPTED_IMAGE_INPUT, MAX_IMAGE_INPUT_BYTES } from "@/lib/upload/types";

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i;

export default function CoverManager({
  documentationId,
  cover,
  isPublished,
}: {
  documentationId: string;
  cover: DocumentationDetail["cover"];
  isPublished: boolean;
}) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function clearSelection() {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setPreviewUrl(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!selected) return;

    const mime = selected.type.toLowerCase();
    const typeOk =
      IMAGE_MIME_TYPES.includes(mime) ||
      (mime === "" && IMAGE_EXTENSION.test(selected.name));
    if (!typeOk) {
      setFeedback({
        kind: "error",
        text: "Format sampul harus JPG, PNG, atau WebP.",
      });
      return;
    }
    if (selected.size <= 0) {
      setFeedback({ kind: "error", text: "File sampul kosong." });
      return;
    }
    if (selected.size > MAX_IMAGE_INPUT_BYTES) {
      setFeedback({ kind: "error", text: "Ukuran sampul maksimal 30 MB." });
      return;
    }

    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(selected);
    previewRef.current = url;
    setFile(selected);
    setPreviewUrl(url);
    setFeedback(null);
  }

  async function handleUpload() {
    if (!file || busy) return;
    setBusy("upload");
    setFeedback(null);
    try {
      const uploaded = await uploadImageFile(file, "covers");
      const result = await setDocumentationCoverAction({
        documentationId,
        upload: {
          path: uploaded.path,
          width: uploaded.width,
          height: uploaded.height,
        },
      });
      if (!result.ok) throw new Error(result.error);

      clearSelection();
      setFeedback({ kind: "success", text: "Sampul berhasil disimpan." });
      router.refresh();
    } catch (error) {
      setFeedback({
        kind: "error",
        text:
          error instanceof Error && error.message
            ? error.message
            : "Gagal menyimpan sampul. Coba lagi.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleRemove() {
    if (busy) return;
    const confirmed = window.confirm("Hapus sampul dokumentasi ini?");
    if (!confirmed) return;

    setBusy("remove");
    setFeedback(null);
    const result = await clearDocumentationCoverAction(documentationId);
    setBusy(null);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.error });
      return;
    }
    setFeedback({ kind: "success", text: "Sampul dihapus." });
    router.refresh();
  }

  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-start">
      <div>
        <p className="field-label">Sampul saat ini</p>
        {cover ? (
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl border-2 border-ink/10 bg-ink/5">
            <Image
              src={cover.src}
              alt="Sampul dokumentasi saat ini"
              fill
              sizes="(min-width: 640px) 220px, 92vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/2] w-full items-center justify-center rounded-2xl border-2 border-dashed border-ink/25 bg-paper p-4 text-center text-xs leading-relaxed text-muted">
            Belum ada sampul. Sampul wajib ada sebelum dokumentasi bisa
            dipublikasikan.
          </div>
        )}
      </div>

      <div>
        <p className="field-label">Upload sampul baru</p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          tabIndex={-1}
          className="sr-only"
          onChange={handleFileChange}
          disabled={busy !== null}
        />

        {!file ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy !== null}
              className="btn btn-outline"
            >
              <span aria-hidden="true">+</span>
              {cover ? "Pilih sampul pengganti" : "Pilih foto sampul"}
            </button>
            <p className="text-xs leading-relaxed text-muted">
              Disarankan rasio 3:2 (mis. 1200×800). JPG, PNG, atau WebP · maks. 30
              MB · otomatis jadi WebP.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-4">
            {previewUrl ? (
              <div className="relative aspect-[3/2] w-40 shrink-0 overflow-hidden rounded-xl border-2 border-ink/15 bg-ink/5">
                <Image
                  src={previewUrl}
                  alt="Pratinjau sampul baru"
                  width={320}
                  height={213}
                  unoptimized
                  className="size-full object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">{file.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                {formatBytes(file.size)} → WebP
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={busy !== null}
                  className="btn btn-primary"
                >
                  {busy === "upload" ? "Mengunggah sampul..." : "Upload sampul"}
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={busy !== null}
                  className="btn btn-ghost btn-sm"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}

        {busy === "upload" ? (
          <div
            aria-hidden="true"
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
          >
            <div className="h-full w-1/2 animate-pulse rounded-full bg-ink" />
          </div>
        ) : null}

        {cover ? (
          <div className="mt-4 border-t-2 border-dashed border-ink/10 pt-3">
            <button
              type="button"
              onClick={handleRemove}
              disabled={busy !== null || isPublished}
              className="btn btn-danger btn-sm"
            >
              {busy === "remove" ? "Menghapus..." : "Hapus sampul"}
            </button>
            {isPublished ? (
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Sampul tidak bisa dihapus selama dokumentasi dipublikasikan.
                Jadikan draft dulu di bagian Informasi dasar.
              </p>
            ) : null}
          </div>
        ) : null}

        {feedback ? (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl border-2 px-3.5 py-2.5 text-sm font-medium leading-relaxed ${
              feedback.kind === "error"
                ? "border-red-700/30 bg-red-50 text-red-800"
                : "border-ink/15 bg-lime/50 text-ink"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}
      </div>
    </div>
  );
}
