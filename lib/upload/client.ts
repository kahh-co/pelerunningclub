"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createUploadTicketAction } from "@/lib/actions/uploads";
import {
  MAX_IMAGE_DIMENSION,
  MAX_IMAGE_INPUT_BYTES,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  type ImageFolder,
  type UploadedImage,
  type UploadedVideo,
} from "@/lib/upload/types";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const VIDEO_EXTENSIONS = /\.(mp4|webm)$/i;
const WEBP_QUALITY = 0.86;

let browserClient: SupabaseClient | null = null;

function getBrowserSupabase(): SupabaseClient {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    ""
  ).trim();

  if (!url || !anonKey) {
    throw new Error(
      "Konfigurasi publik Supabase belum lengkap (NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY).",
    );
  }
  if (!browserClient) {
    browserClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return browserClient;
}

type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
};

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        dispose: () => bitmap.close(),
      };
    } catch {
      // Coba cara cadangan di bawah (mis. browser lama tanpa opsi orientasi).
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = objectUrl;
    await image.decode();
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      dispose: () => URL.revokeObjectURL(objectUrl),
    };
  } catch {
    URL.revokeObjectURL(objectUrl);
    throw new Error("Foto tidak bisa dibaca. Pastikan file JPG, PNG, atau WebP yang valid.");
  }
}

function canvasToWebp(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Browser gagal mengompres foto ke WebP."));
      },
      "image/webp",
      WEBP_QUALITY,
    );
  });
}

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
};

/**
 * Foto diperkecil (maks. 2560 px), diputar sesuai EXIF, dikonversi ke WebP,
 * dan otomatis kehilangan metadata lokasi/EXIF karena digambar ulang ke canvas.
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  const mime = file.type.toLowerCase();
  const mimeOk = IMAGE_TYPES.includes(mime);
  const extensionOk = IMAGE_EXTENSIONS.test(file.name);
  if (!mimeOk && !(mime === "" && extensionOk)) {
    throw new Error(
      "Format foto harus JPG, PNG, atau WebP. Foto HEIC/HEIF dari iPhone mohon diubah dulu ke JPG.",
    );
  }
  if (file.size <= 0) throw new Error("File foto kosong.");
  if (file.size > MAX_IMAGE_INPUT_BYTES) {
    throw new Error("Ukuran foto asli maksimal 30 MB.");
  }

  const decoded = await decodeImage(file);
  try {
    if (!decoded.width || !decoded.height) {
      throw new Error("Dimensi foto tidak terbaca.");
    }
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(decoded.width, decoded.height));
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Browser tidak mendukung pengolahan gambar.");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(decoded.source, 0, 0, width, height);

    const blob = await canvasToWebp(canvas);
    if (blob.size <= 0) throw new Error("Hasil kompresi foto kosong.");
    if (blob.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new Error("Hasil kompresi foto masih melebihi 15 MB. Coba foto lain.");
    }
    return { blob, width, height };
  } finally {
    decoded.dispose();
  }
}

/** Kompres di browser, minta signed URL, lalu upload langsung ke Supabase Storage. */
export async function uploadImageFile(
  file: File,
  folder: ImageFolder,
): Promise<UploadedImage> {
  const prepared = await prepareImage(file);

  const ticketResult = await createUploadTicketAction({
    kind: "image",
    folder,
    mimeType: "image/webp",
    sizeBytes: prepared.blob.size,
  });
  if (!ticketResult.ok) throw new Error(ticketResult.error);
  const ticket = ticketResult.data;

  const supabase = getBrowserSupabase();
  const { error } = await supabase.storage
    .from(ticket.bucket)
    .uploadToSignedUrl(ticket.path, ticket.token, prepared.blob, {
      contentType: "image/webp",
      cacheControl: "31536000",
    });
  if (error) {
    throw new Error(error.message || "Upload foto ke Storage gagal.");
  }

  return { path: ticket.path, width: prepared.width, height: prepared.height };
}

/** Upload video MP4/WebM (maks. 100 MB) langsung dari browser ke Supabase Storage. */
export async function uploadVideoFile(file: File): Promise<UploadedVideo> {
  const mime = file.type.toLowerCase();
  const extension = file.name.toLowerCase();

  let mimeType = "";
  if (mime === "video/mp4" || mime === "video/webm") {
    mimeType = mime;
  } else if ((!mime || mime === "application/octet-stream") && VIDEO_EXTENSIONS.test(extension)) {
    mimeType = /\.webm$/i.test(extension) ? "video/webm" : "video/mp4";
  } else {
    throw new Error(
      "Format video harus MP4 atau WebM. Video .mov/QuickTime mohon dikonversi ke MP4 dulu.",
    );
  }

  if (file.size <= 0) throw new Error("File video kosong.");
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    throw new Error("Ukuran video maksimal 100 MB. Potong atau kompres videonya dulu.");
  }

  const ticketResult = await createUploadTicketAction({
    kind: "video",
    folder: "videos",
    mimeType,
    sizeBytes: file.size,
  });
  if (!ticketResult.ok) throw new Error(ticketResult.error);
  const ticket = ticketResult.data;

  const supabase = getBrowserSupabase();
  const { error } = await supabase.storage
    .from(ticket.bucket)
    .uploadToSignedUrl(ticket.path, ticket.token, file, {
      contentType: mimeType,
      cacheControl: "31536000",
    });
  if (error) {
    throw new Error(error.message || "Upload video ke Storage gagal.");
  }

  return { path: ticket.path };
}
