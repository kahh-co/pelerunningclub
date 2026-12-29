"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import {
  removeDocumentationVideoAction,
  setDocumentationVideoAction,
} from "@/lib/actions/documentation";
import { formatBytes } from "@/lib/format";
import type { DocumentationDetail } from "@/lib/types";
import { uploadVideoFile } from "@/lib/upload/client";
import {
  ACCEPTED_VIDEO_INPUT,
  MAX_VIDEO_UPLOAD_BYTES,
} from "@/lib/upload/types";

const VIDEO_EXTENSION = /\.(mp4|webm)$/i;

function validateVideoFile(file: File): { ok: true; mimeType: string } | { ok: false; error: string } {
  const mime = file.type.toLowerCase();
  let mimeType = "";
  if (mime === "video/mp4" || mime === "video/webm") {
    mimeType = mime;
  } else if (
    (mime === "" || mime === "application/octet-stream") &&
    VIDEO_EXTENSION.test(file.name)
  ) {
    mimeType = /\.webm$/i.test(file.name) ? "video/webm" : "video/mp4";
  } else {
    return {
      ok: false,
      error:
        "Format video harus MP4 atau WebM. Video .mov/QuickTime mohon dikonversi ke MP4 dulu.",
    };
  }

  if (file.size <= 0) return { ok: false, error: "File video kosong." };
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "Ukuran video maksimal 100 MB. Potong atau kompres videonya dulu.",
    };
  }
  return { ok: true, mimeType };
}

export default function VideoManager({
  documentationId,
  video,
}: {
  documentationId: string;
  video: DocumentationDetail["video"];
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

    const validation = validateVideoFile(selected);
    if (!validation.ok) {
      setFeedback({ kind: "error", text: validation.error });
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
      const uploaded = await uploadVideoFile(file);
      const result = await setDocumentationVideoAction({
        documentationId,
        upload: { path: uploaded.path },
      });
      if (!result.ok) throw new Error(result.error);

      clearSelection();
      setFeedback({
        kind: "success",
        text: "Video berhasil diunggah dan disimpan.",
      });
      router.refresh();
    } catch (error) {
      setFeedback({
        kind: "error",
        text:
          error instanceof Error && error.message
            ? error.message
            : "Gagal mengunggah video. Coba lagi.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleRemove() {
    if (busy) return;
    const confirmed = window.confirm(
      "Hapus video upload dari dokumentasi ini? Jika ada URL video eksternal di formulir Informasi dasar, URL itu tetap dipakai.",
    );
    if (!confirmed) return;

    setBusy("remove");
    setFeedback(null);
    const result = await removeDocumentationVideoAction(documentationId);
    setBusy(null);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.error });
      return;
    }
    setFeedback({ kind: "success", text: "Video upload dihapus." });
    router.refresh();
  }

  return (
    <div>
      {video ? (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-ink">
            <video
              controls
              playsInline
              preload="metadata"
              src={video.src}
              className="aspect-video h-auto w-full bg-ink"
            >
              Browser kamu belum mendukung pemutar video.
            </video>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted">
              Video terupload · {video.mimeType === "video/webm" ? "WebM" : "MP4"}{" "}
              · {formatBytes(video.sizeBytes)}
            </p>
            <button
              type="button"
              onClick={handleRemove}
              disabled={busy !== null}
              className="btn btn-danger btn-sm"
            >
              {busy === "remove" ? "Menghapus..." : "Hapus video"}
            </button>
          </div>
        </div>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-ink/20 bg-paper px-4 py-3 text-sm leading-relaxed text-muted">
          Belum ada video yang diupload. Kalau dokumentasi ini bertipe Video,
          upload video recap di sini supaya bisa diputar di halaman publik.
        </p>
      )}

      <div
        className={
          video ? "mt-5 border-t-2 border-dashed border-ink/10 pt-5" : "mt-4"
        }
      >
        <p className="field-label">
          {video ? "Ganti video upload" : "Upload video"}
        </p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_VIDEO_INPUT}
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
              Pilih video
            </button>
            <p className="text-xs leading-relaxed text-muted">
              MP4 atau WebM · maks. 100 MB per file. Video diunggah langsung dari
              browser; jangan tutup halaman selama proses berjalan.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {previewUrl ? (
              <video
                controls
                playsInline
                preload="metadata"
                src={previewUrl}
                className="aspect-video h-auto max-h-72 w-full max-w-xl rounded-xl border-2 border-ink/10 bg-ink"
              >
                Pratinjau video tidak didukung browser ini.
              </video>
            ) : null}
            <p className="text-sm">
              <span className="font-bold text-ink">{file.name}</span>
              <span className="text-muted"> · {formatBytes(file.size)}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUpload}
                disabled={busy !== null}
                className="btn btn-primary"
              >
                {busy === "upload"
                  ? "Mengunggah video..."
                  : video
                    ? "Upload video pengganti"
                    : "Upload video"}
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
        )}

        {busy === "upload" ? (
          <div className="mt-3">
            <div
              aria-hidden="true"
              className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
            >
              <div className="h-full w-1/2 animate-pulse rounded-full bg-ink" />
            </div>
            <p role="status" className="mt-2 text-xs font-medium text-muted">
              Mengunggah video... proses bisa lama tergantung ukuran file dan
              koneksi. Jangan tutup atau muat ulang halaman.
            </p>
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

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Catatan: player di situs publik hanya memutar file video MP4/WebM.
          Tautan YouTube atau media sosial tidak bisa diputar langsung—gunakan
          upload video atau URL file video langsung di bagian Informasi dasar.
        </p>
      </div>
    </div>
  );
}
