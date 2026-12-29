"use server";

import { randomUUID } from "node:crypto";
import { checkModeratorAction } from "@/lib/actions/guard";
import {
  actionError,
  actionOk,
  describeError,
  type ActionResult,
} from "@/lib/forms";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getStorageBucket } from "@/lib/supabase/config";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  type UploadTicket,
} from "@/lib/upload/types";
import {
  uploadTicketSchema,
  validationMessages,
  type UploadTicketInput,
} from "@/lib/validation";

/**
 * Membuat signed upload URL supaya file besar (foto/video) diunggah langsung
 * dari browser ke Supabase Storage, bukan lewat server Vercel.
 */
export async function createUploadTicketAction(
  input: UploadTicketInput,
): Promise<ActionResult<UploadTicket>> {
  const guard = await checkModeratorAction();
  if (guard) return actionError(guard);

  const parsed = uploadTicketSchema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = validationMessages(parsed.error);
    return actionError(
      Object.values(fieldErrors)[0] ?? "Data upload tidak valid.",
      fieldErrors,
    );
  }

  const { kind, folder, mimeType, sizeBytes } = parsed.data;
  let extension = "";

  if (kind === "image") {
    if (folder === "videos") {
      return actionError("Folder upload gambar tidak valid.");
    }
    if (mimeType !== "image/webp") {
      return actionError("Foto harus dikonversi ke WebP terlebih dahulu.");
    }
    if (sizeBytes > MAX_IMAGE_UPLOAD_BYTES) {
      return actionError("Ukuran foto hasil kompresi melebihi 15 MB.");
    }
    extension = "webp";
  } else {
    if (folder !== "videos") {
      return actionError("Folder upload video tidak valid.");
    }
    if (mimeType !== "video/mp4" && mimeType !== "video/webm") {
      return actionError("Video harus berformat MP4 atau WebM.");
    }
    if (sizeBytes > MAX_VIDEO_UPLOAD_BYTES) {
      return actionError("Ukuran video melebihi batas 100 MB.");
    }
    extension = mimeType === "video/webm" ? "webm" : "mp4";
  }

  const path = `${folder}/${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`;

  try {
    const supabase = getSupabaseAdmin();
    const bucket = getStorageBucket();
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path, { upsert: false });

    if (error || !data?.token) {
      console.error("[upload] gagal membuat signed upload URL:", error);
      return actionError(
        describeError(error, "Gagal menyiapkan upload. Coba lagi beberapa saat."),
      );
    }

    return actionOk({ bucket, path, token: data.token });
  } catch (error) {
    console.error("[upload] createUploadTicketAction:", error);
    return actionError(describeError(error, "Gagal menyiapkan upload."));
  }
}
