import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStorageBucket } from "@/lib/supabase/config";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  type UploadFolder,
  type UploadKind,
} from "@/lib/upload/types";
import type { UploadReference } from "@/lib/validation";

const UUID_PART =
  "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

const IMAGE_PATH_PATTERN = new RegExp(
  `^(gallery|covers|documentation)/\\d{4}/${UUID_PART}\\.webp$`,
);
const VIDEO_PATH_PATTERN = new RegExp(`^videos/\\d{4}/${UUID_PART}\\.(mp4|webm)$`);

export type VerifiedMedia = {
  mediaId: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
};

export function isAllowedUploadPath(
  path: string,
  kind: UploadKind,
  folders: UploadFolder[],
): boolean {
  if (kind === "image") {
    if (!IMAGE_PATH_PATTERN.test(path)) return false;
    const folder = path.split("/")[0] as UploadFolder;
    return folders.includes(folder);
  }
  return folders.includes("videos") && VIDEO_PATH_PATTERN.test(path);
}

async function removeObject(supabase: SupabaseClient, path: string): Promise<void> {
  try {
    await supabase.storage.from(getStorageBucket()).remove([path]);
  } catch (error) {
    console.error("[media] gagal menghapus objek Storage:", path, error);
  }
}

/**
 * Memastikan file benar-benar sudah terunggah ke Supabase Storage, ukuran dan
 * tipenya sesuai, lalu mencatatnya di tabel `media`.
 */
export async function registerUploadedMedia(
  supabase: SupabaseClient,
  upload: UploadReference,
  options: { kind: UploadKind; folders: UploadFolder[] },
): Promise<VerifiedMedia> {
  const { kind, folders } = options;

  if (!isAllowedUploadPath(upload.path, kind, folders)) {
    throw new Error("Lokasi file upload tidak valid.");
  }

  const bucket = getStorageBucket();
  const { data, error } = await supabase.storage.from(bucket).info(upload.path);
  if (error || !data) {
    const detail = error?.message ? ` (${error.message})` : "";
    throw new Error(
      `File upload tidak ditemukan di Storage${detail}. Coba upload ulang.`,
    );
  }

  const info = data as unknown as {
    size?: number;
    contentType?: string;
    content_type?: string;
    metadata?: { size?: number; mimetype?: string };
  };
  const sizeBytes = Number(info.size ?? info.metadata?.size ?? 0);
  const mimeType = String(
    info.contentType ?? info.content_type ?? info.metadata?.mimetype ?? "",
  ).toLowerCase();

  const maxBytes = kind === "image" ? MAX_IMAGE_UPLOAD_BYTES : MAX_VIDEO_UPLOAD_BYTES;
  const mimeAllowed =
    kind === "image"
      ? mimeType === "image/webp"
      : mimeType === "video/mp4" || mimeType === "video/webm";

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
    await removeObject(supabase, upload.path);
    throw new Error("Ukuran file upload tidak sesuai batas.");
  }
  if (!mimeAllowed) {
    await removeObject(supabase, upload.path);
    throw new Error("Tipe file upload tidak didukung.");
  }

  const width =
    kind === "image" && upload.width && upload.width > 0 ? Math.round(upload.width) : null;
  const height =
    kind === "image" && upload.height && upload.height > 0
      ? Math.round(upload.height)
      : null;

  const { data: inserted, error: insertError } = await supabase
    .from("media")
    .insert({
      kind,
      storage_path: upload.path,
      mime_type: mimeType,
      size_bytes: sizeBytes,
      width,
      height,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    await removeObject(supabase, upload.path);
    throw insertError ?? new Error("Gagal mencatat file upload.");
  }

  return {
    mediaId: String((inserted as { id: string }).id),
    storagePath: upload.path,
    mimeType,
    sizeBytes,
    width,
    height,
  };
}

/**
 * Hapus file + baris `media` hanya jika sudah tidak dipakai galeri, sampul,
 * video, atau foto dokumentasi mana pun.
 */
export async function cleanupMediaIfUnreferenced(
  supabase: SupabaseClient,
  mediaId: string | null | undefined,
): Promise<void> {
  if (!mediaId) return;

  const { data: mediaData, error: mediaError } = await supabase
    .from("media")
    .select("id, storage_path")
    .eq("id", mediaId)
    .maybeSingle();
  if (mediaError) throw mediaError;

  const media = mediaData as { id: string; storage_path: string } | null;
  if (!media) return;

  const [gallery, covers, videos, photos] = await Promise.all([
    supabase
      .from("gallery_items")
      .select("id", { count: "exact", head: true })
      .eq("media_id", mediaId),
    supabase
      .from("documentation")
      .select("id", { count: "exact", head: true })
      .eq("cover_media_id", mediaId),
    supabase
      .from("documentation")
      .select("id", { count: "exact", head: true })
      .eq("video_media_id", mediaId),
    supabase
      .from("documentation_photos")
      .select("id", { count: "exact", head: true })
      .eq("media_id", mediaId),
  ]);

  const refs =
    (gallery.count ?? 0) + (covers.count ?? 0) + (videos.count ?? 0) + (photos.count ?? 0);
  if (refs > 0) return;

  try {
    await supabase.storage.from(getStorageBucket()).remove([media.storage_path]);
  } catch (error) {
    console.error("[media] gagal menghapus objek Storage:", media.storage_path, error);
  }

  const { error: deleteError } = await supabase.from("media").delete().eq("id", mediaId);
  if (deleteError) throw deleteError;
}

export async function cleanupMediaIds(
  supabase: SupabaseClient,
  mediaIds: Array<string | null | undefined>,
): Promise<void> {
  const uniqueIds = [...new Set(mediaIds.filter((id): id is string => Boolean(id)))];
  for (const mediaId of uniqueIds) {
    try {
      await cleanupMediaIfUnreferenced(supabase, mediaId);
    } catch (error) {
      console.error("[media] gagal membersihkan media:", mediaId, error);
    }
  }
}
