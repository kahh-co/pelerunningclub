"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { formatBytes } from "@/lib/format";
import { uploadImageFile } from "@/lib/upload/client";
import {
  ACCEPTED_IMAGE_INPUT,
  MAX_IMAGE_INPUT_BYTES,
  type ImageFolder,
  type UploadedImage,
} from "@/lib/upload/types";

const MAX_BATCH = 20;
const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i;

export type ImageUploadResult =
  | { ok: true }
  | { ok: false; error: string };

type PendingImage = {
  id: string;
  file: File;
  previewUrl: string;
  alt: string;
  status: "ready" | "uploading" | "error";
  error?: string;
};

type ImageUploadFormProps = {
  folder: ImageFolder;
  onUpload: (upload: UploadedImage, alt: string) => Promise<ImageUploadResult>;
  addLabel?: string;
  uploadLabel?: string;
  hint?: string;
};

function defaultAltFromFilename(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return base.length >= 3 ? base.slice(0, 220) : "Foto Pelerun Club";
}

/**
 * Antrean upload foto: validasi di browser → konversi WebP → upload langsung
 * ke Supabase Storage lewat signed URL → simpan metadata lewat `onUpload`.
 */
export default function ImageUploadForm({
  folder,
  onUpload,
  addLabel = "Pilih foto",
  uploadLabel = "Upload foto",
  hint = "JPG, PNG, atau WebP · maks. 30 MB per foto · otomatis dikompres ke WebP (maks. 2560 px)",
}: ImageUploadFormProps) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<PendingImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const itemsRef = useRef<PendingImage[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Bersihkan object URL pratinjau saat komponen dilepas.
  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  function addFiles(files: File[]) {
    if (files.length === 0 || uploading) return;
    setFeedback(null);

    const remaining = MAX_BATCH - items.length;
    if (remaining <= 0) {
      setFeedback({
        kind: "error",
        text: `Maksimal ${MAX_BATCH} foto dalam satu antrean. Upload dulu yang sudah ada.`,
      });
      return;
    }

    const accepted = files.slice(0, remaining);
    const valid: File[] = [];
    const rejected: string[] = [];

    for (const file of accepted) {
      const mime = file.type.toLowerCase();
      const typeOk =
        IMAGE_MIME_TYPES.includes(mime) ||
        (mime === "" && IMAGE_EXTENSION.test(file.name));
      if (!typeOk) {
        rejected.push(`${file.name} (format harus JPG, PNG, atau WebP)`);
        continue;
      }
      if (file.size <= 0) {
        rejected.push(`${file.name} (file kosong)`);
        continue;
      }
      if (file.size > MAX_IMAGE_INPUT_BYTES) {
        rejected.push(`${file.name} (ukuran di atas 30 MB)`);
        continue;
      }
      valid.push(file);
    }

    if (valid.length > 0) {
      const next: PendingImage[] = valid.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        alt: defaultAltFromFilename(file.name),
        status: "ready",
      }));
      setItems((previous) => [...previous, ...next]);
    }

    if (rejected.length > 0) {
      setFeedback({
        kind: "error",
        text: `Sebagian file dilewati: ${rejected.join("; ")}.`,
      });
    } else if (files.length > accepted.length) {
      setFeedback({
        kind: "error",
        text: `Hanya ${accepted.length} foto pertama yang masuk antrean (maks. ${MAX_BATCH} per batch).`,
      });
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    addFiles(files);
  }

  function removeItem(id: string) {
    if (uploading) return;
    const target = items.find((item) => item.id === id);
    if (target) URL.revokeObjectURL(target.previewUrl);
    setItems((previous) => previous.filter((item) => item.id !== id));
  }

  function clearQueue() {
    if (uploading) return;
    for (const item of items) URL.revokeObjectURL(item.previewUrl);
    setItems([]);
    setFeedback(null);
  }

  function updateAlt(id: string, value: string) {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, alt: value, status: "ready", error: undefined }
          : item,
      ),
    );
  }

  async function handleUploadAll() {
    if (uploading || items.length === 0) return;

    const invalidIds = new Set<string>();
    for (const item of items) {
      const alt = item.alt.trim();
      if (alt.length < 3 || alt.length > 220) invalidIds.add(item.id);
    }
    if (invalidIds.size > 0) {
      setItems((previous) =>
        previous.map((item) =>
          invalidIds.has(item.id)
            ? {
                ...item,
                status: "error",
                error: "Deskripsi foto harus 3–220 karakter.",
              }
            : item,
        ),
      );
      setFeedback({
        kind: "error",
        text: "Lengkapi deskripsi foto (minimal 3 karakter) sebelum upload. Deskripsi dipakai sebagai teks alternatif untuk pembaca layar.",
      });
      return;
    }

    setUploading(true);
    setFeedback(null);
    let successCount = 0;
    let failureCount = 0;
    let lastError = "";

    for (const item of items) {
      const alt = item.alt.trim();
      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, status: "uploading", error: undefined }
            : current,
        ),
      );

      try {
        const uploaded = await uploadImageFile(item.file, folder);
        const result = await onUpload(uploaded, alt);
        if (!result.ok) throw new Error(result.error);

        successCount += 1;
        URL.revokeObjectURL(item.previewUrl);
        setItems((previous) => previous.filter((current) => current.id !== item.id));
      } catch (error) {
        failureCount += 1;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Gagal mengunggah foto.";
        lastError = message;
        setItems((previous) =>
          previous.map((current) =>
            current.id === item.id
              ? { ...current, status: "error", error: message }
              : current,
          ),
        );
      }
    }

    setUploading(false);

    if (successCount > 0) {
      setFeedback({
        kind: failureCount > 0 ? "error" : "success",
        text:
          failureCount > 0
            ? `${successCount} foto berhasil diunggah, ${failureCount} gagal. Periksa pesan di daftar antrean lalu coba lagi.`
            : `${successCount} foto berhasil diunggah.`,
      });
      router.refresh();
    } else if (lastError) {
      setFeedback({ kind: "error", text: lastError });
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_INPUT}
          multiple
          tabIndex={-1}
          className="sr-only"
          onChange={handleInputChange}
          disabled={uploading}
        />
        <button
          type="button"
          className="btn btn-outline shrink-0 self-start sm:self-auto"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          <span aria-hidden="true">+</span>
          {addLabel}
        </button>
        <p className="text-xs leading-relaxed text-muted">{hint}</p>
      </div>

      {items.length > 0 ? (
        <div className="mt-5">
          <ul className="space-y-3" aria-label="Antrean foto yang akan diunggah">
            {items.map((item) => (
              <li
                key={item.id}
                className={`rounded-2xl border-2 p-3 sm:p-4 ${
                  item.status === "error"
                    ? "border-red-700/30 bg-red-50/60"
                    : "border-ink/10 bg-paper"
                }`}
              >
                <div className="flex gap-3">
                  <Image
                    src={item.previewUrl}
                    alt=""
                    width={80}
                    height={80}
                    unoptimized
                    className="size-20 shrink-0 rounded-xl border-2 border-ink/10 bg-ink/5 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {item.file.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {formatBytes(item.file.size)} → WebP
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={uploading}
                        aria-label={`Hapus ${item.file.name} dari antrean`}
                        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-transparent text-lg font-bold leading-none text-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </div>

                    <div className="mt-2">
                      <label
                        htmlFor={`${inputId}-alt-${item.id}`}
                        className="sr-only"
                      >
                        Deskripsi foto {item.file.name}
                      </label>
                      <input
                        id={`${inputId}-alt-${item.id}`}
                        type="text"
                        value={item.alt}
                        onChange={(event) => updateAlt(item.id, event.target.value)}
                        maxLength={220}
                        placeholder="Deskripsi foto untuk teks alternatif"
                        className="field"
                        disabled={uploading}
                        aria-invalid={item.status === "error"}
                      />
                      {item.status === "uploading" ? (
                        <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                          Mengompres &amp; mengunggah...
                        </p>
                      ) : null}
                      {item.status === "error" && item.error ? (
                        <p className="mt-1.5 text-xs font-medium text-red-700">
                          {item.error}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {uploading ? (
            <div
              aria-hidden="true"
              className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
            >
              <div className="h-full w-1/2 animate-pulse rounded-full bg-ink" />
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleUploadAll}
              disabled={uploading}
              className="btn btn-primary"
            >
              {uploading ? "Mengunggah foto..." : `${uploadLabel} (${items.length})`}
            </button>
            <button
              type="button"
              onClick={clearQueue}
              disabled={uploading}
              className="btn btn-ghost btn-sm"
            >
              Kosongkan antrean
            </button>
          </div>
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
  );
}
