import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/format";
import {
  cleanupMediaIfUnreferenced,
  cleanupMediaIds,
  registerUploadedMedia,
} from "@/lib/media-server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { mediaPublicUrl } from "@/lib/supabase/config";
import type {
  DocumentationDetail,
  DocumentationPhoto,
  DocumentationType,
  GalleryItem,
  ScheduleItem,
} from "@/lib/types";
import type { UploadReference } from "@/lib/validation";
import {
  fetchMediaMap,
  type DocumentationPhotoRow,
  type DocumentationRow,
  type GalleryRow,
  type RunSessionRow,
} from "./rows";

type Direction = "up" | "down";

function rowsOf<T>(data: unknown): T[] {
  return (data ?? []) as unknown as T[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function swapByIndex<T>(items: T[], index: number, direction: Direction): [T, T] | null {
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= items.length) return null;
  return [items[index], items[target]];
}

/* ========================================================================== */
/* Galeri                                                                      */
/* ========================================================================== */

export async function listGalleryItems(): Promise<GalleryItem[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;

  const items = rowsOf<GalleryRow>(data);
  const media = await fetchMediaMap(
    supabase,
    items.map((item) => item.media_id),
  );

  return items.flatMap((item) => {
    const file = media.get(item.media_id);
    if (!file) return [];
    return [
      {
        id: item.id,
        mediaId: item.media_id,
        src: mediaPublicUrl(file.storage_path),
        alt: item.alt,
        sortOrder: item.sort_order,
        isPublished: item.is_published,
        width: file.width ?? undefined,
        height: file.height ?? undefined,
        createdAt: item.created_at,
      },
    ];
  });
}

async function nextSortOrder(
  supabase: SupabaseClient,
  table: "gallery_items" | "run_sessions",
): Promise<number> {
  const { data, error } = await supabase
    .from(table)
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  const last = data as unknown as { sort_order: number } | null;
  return (last?.sort_order ?? -1) + 1;
}

export async function createGalleryItem(input: {
  upload: UploadReference;
  alt: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const media = await registerUploadedMedia(supabase, input.upload, {
    kind: "image",
    folders: ["gallery"],
  });

  try {
    const sortOrder = await nextSortOrder(supabase, "gallery_items");
    const { error } = await supabase.from("gallery_items").insert({
      media_id: media.mediaId,
      alt: input.alt,
      sort_order: sortOrder,
      is_published: true,
    });
    if (error) throw error;
  } catch (error) {
    await cleanupMediaIfUnreferenced(supabase, media.mediaId).catch(() => undefined);
    throw error;
  }
}

export async function updateGalleryItem(input: {
  id: string;
  alt: string;
  isPublished: boolean;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gallery_items")
    .update({ alt: input.alt, is_published: input.isPublished, updated_at: nowIso() })
    .eq("id", input.id)
    .select("id");
  if (error) throw error;
  if (rowsOf<{ id: string }>(data).length === 0) {
    throw new Error("Item galeri tidak ditemukan.");
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("media_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  const item = data as unknown as { media_id: string } | null;
  if (!item) throw new Error("Item galeri tidak ditemukan.");

  const { error: deleteError } = await supabase.from("gallery_items").delete().eq("id", id);
  if (deleteError) throw deleteError;

  await cleanupMediaIfUnreferenced(supabase, item.media_id);
}

export async function moveGalleryItem(input: {
  id: string;
  direction: Direction;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;

  const items = rowsOf<{ id: string; sort_order: number }>(data);
  const index = items.findIndex((item) => item.id === input.id);
  const pair = swapByIndex(items, index, input.direction);
  if (!pair) return;

  const [first, second] = pair;
  const firstUpdate = await supabase
    .from("gallery_items")
    .update({ sort_order: second.sort_order, updated_at: nowIso() })
    .eq("id", first.id);
  if (firstUpdate.error) throw firstUpdate.error;

  const secondUpdate = await supabase
    .from("gallery_items")
    .update({ sort_order: first.sort_order, updated_at: nowIso() })
    .eq("id", second.id);
  if (secondUpdate.error) throw secondUpdate.error;
}

/* ========================================================================== */
/* Dokumentasi                                                                 */
/* ========================================================================== */

async function hydrateDocumentation(
  supabase: SupabaseClient,
  docs: DocumentationRow[],
): Promise<DocumentationDetail[]> {
  if (docs.length === 0) return [];

  const docIds = docs.map((doc) => doc.id);
  const [files, photoResult] = await Promise.all([
    fetchMediaMap(
      supabase,
      docs.flatMap((doc) => [doc.cover_media_id, doc.video_media_id]),
    ),
    supabase
      .from("documentation_photos")
      .select("*")
      .in("documentation_id", docIds)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);
  if (photoResult.error) throw photoResult.error;

  const photoRows = rowsOf<DocumentationPhotoRow>(photoResult.data);
  const photoMedia = await fetchMediaMap(
    supabase,
    photoRows.map((row) => row.media_id),
  );

  const photosByDoc = new Map<string, DocumentationPhoto[]>();
  for (const row of photoRows) {
    const file = photoMedia.get(row.media_id);
    if (!file) continue;
    const list = photosByDoc.get(row.documentation_id) ?? [];
    list.push({
      id: row.id,
      mediaId: row.media_id,
      src: mediaPublicUrl(file.storage_path),
      alt: row.alt,
      position: row.position,
      width: file.width ?? undefined,
      height: file.height ?? undefined,
    });
    photosByDoc.set(row.documentation_id, list);
  }

  return docs.map((doc) => {
    const coverMedia = doc.cover_media_id ? files.get(doc.cover_media_id) : null;
    const videoMedia = doc.video_media_id ? files.get(doc.video_media_id) : null;
    return {
      id: doc.id,
      slug: doc.slug,
      type: doc.type as DocumentationType,
      title: doc.title,
      date: doc.date,
      summary: doc.summary,
      isPublished: doc.is_published,
      cover: coverMedia
        ? {
            mediaId: coverMedia.id,
            src: mediaPublicUrl(coverMedia.storage_path),
            width: coverMedia.width ?? undefined,
            height: coverMedia.height ?? undefined,
          }
        : null,
      video: videoMedia
        ? {
            mediaId: videoMedia.id,
            src: mediaPublicUrl(videoMedia.storage_path),
            sizeBytes: videoMedia.size_bytes,
            mimeType: videoMedia.mime_type,
          }
        : null,
      videoUrl: doc.video_url,
      photos: photosByDoc.get(doc.id) ?? [],
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
    };
  });
}

export async function listDocumentationAdmin(): Promise<DocumentationDetail[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("*")
    .order("updated_at", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return hydrateDocumentation(supabase, rowsOf<DocumentationRow>(data));
}

export async function getDocumentationAdmin(
  id: string,
): Promise<DocumentationDetail | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  const doc = data as unknown as DocumentationRow | null;
  if (!doc) return null;
  const [detail] = await hydrateDocumentation(supabase, [doc]);
  return detail ?? null;
}

async function slugTaken(
  supabase: SupabaseClient,
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("documentation")
    .select("id")
    .eq("slug", slug);
  if (error) throw error;
  return rowsOf<{ id: string }>(data).some((row) => row.id !== excludeId);
}

async function uniqueSlugFromTitle(
  supabase: SupabaseClient,
  title: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(title) || "dokumentasi";
  for (let index = 1; index <= 200; index += 1) {
    const candidate = index === 1 ? base : `${base}-${index}`;
    if (!(await slugTaken(supabase, candidate, excludeId))) return candidate;
  }
  return `${base}-${Date.now()}`;
}

async function resolveSlug(
  supabase: SupabaseClient,
  options: {
    requested: string;
    title: string;
    currentSlug?: string;
    excludeId?: string;
  },
): Promise<string> {
  const requested = options.requested.trim();

  if (requested) {
    if (requested === options.currentSlug) return requested;
    if (await slugTaken(supabase, requested, options.excludeId)) {
      throw new Error(`Slug "${requested}" sudah dipakai dokumentasi lain.`);
    }
    return requested;
  }

  const generated = await uniqueSlugFromTitle(supabase, options.title, options.excludeId);
  if (options.currentSlug && generated === options.currentSlug) return generated;
  return generated;
}

async function touchDocumentation(supabase: SupabaseClient, id: string): Promise<void> {
  const { error } = await supabase
    .from("documentation")
    .update({ updated_at: nowIso() })
    .eq("id", id);
  if (error) throw error;
}

export async function createDocumentation(input: {
  type: DocumentationType;
  title: string;
  slug: string;
  date: string;
  summary: string;
  videoUrl: string;
}): Promise<{ id: string; slug: string }> {
  const supabase = getSupabaseAdmin();
  const slug = await resolveSlug(supabase, {
    requested: input.slug,
    title: input.title,
  });

  const { data, error } = await supabase
    .from("documentation")
    .insert({
      slug,
      type: input.type,
      title: input.title,
      date: input.date,
      summary: input.summary,
      video_url: input.videoUrl || null,
      is_published: false,
    })
    .select("id, slug")
    .single();
  if (error) throw error;
  const row = data as unknown as { id: string; slug: string };
  return row;
}

export async function updateDocumentation(input: {
  id: string;
  type: DocumentationType;
  title: string;
  slug: string;
  date: string;
  summary: string;
  videoUrl: string;
  isPublished: boolean;
}): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data: currentData, error: currentError } = await supabase
    .from("documentation")
    .select("id, slug, cover_media_id")
    .eq("id", input.id)
    .maybeSingle();
  if (currentError) throw currentError;

  const current = currentData as unknown as {
    id: string;
    slug: string;
    cover_media_id: string | null;
  } | null;
  if (!current) throw new Error("Dokumentasi tidak ditemukan.");

  if (input.isPublished && !current.cover_media_id) {
    throw new Error(
      "Upload sampul terlebih dahulu sebelum mempublikasikan dokumentasi.",
    );
  }

  const slug = await resolveSlug(supabase, {
    requested: input.slug,
    title: input.title,
    currentSlug: current.slug,
    excludeId: input.id,
  });

  const { data, error } = await supabase
    .from("documentation")
    .update({
      type: input.type,
      title: input.title,
      slug,
      date: input.date,
      summary: input.summary,
      video_url: input.videoUrl || null,
      is_published: input.isPublished,
      updated_at: nowIso(),
    })
    .eq("id", input.id)
    .select("id");
  if (error) throw error;
  if (rowsOf<{ id: string }>(data).length === 0) {
    throw new Error("Dokumentasi tidak ditemukan.");
  }
  return slug;
}

export async function deleteDocumentation(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("id, cover_media_id, video_media_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;

  const doc = data as unknown as {
    id: string;
    cover_media_id: string | null;
    video_media_id: string | null;
  } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");

  const { data: photosData, error: photosError } = await supabase
    .from("documentation_photos")
    .select("media_id")
    .eq("documentation_id", id);
  if (photosError) throw photosError;

  const { error: deleteError } = await supabase.from("documentation").delete().eq("id", id);
  if (deleteError) throw deleteError;

  const mediaIds = [
    doc.cover_media_id,
    doc.video_media_id,
    ...rowsOf<{ media_id: string }>(photosData).map((row) => row.media_id),
  ];
  await cleanupMediaIds(supabase, mediaIds);
}

export async function setDocumentationCover(input: {
  documentationId: string;
  upload: UploadReference;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("id, cover_media_id")
    .eq("id", input.documentationId)
    .maybeSingle();
  if (error) throw error;
  const doc = data as unknown as { id: string; cover_media_id: string | null } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");

  const media = await registerUploadedMedia(supabase, input.upload, {
    kind: "image",
    folders: ["covers"],
  });

  try {
    const { error: updateError } = await supabase
      .from("documentation")
      .update({ cover_media_id: media.mediaId, updated_at: nowIso() })
      .eq("id", doc.id);
    if (updateError) throw updateError;
  } catch (errorUpdate) {
    await cleanupMediaIfUnreferenced(supabase, media.mediaId).catch(() => undefined);
    throw errorUpdate;
  }

  await cleanupMediaIfUnreferenced(supabase, doc.cover_media_id);
}

export async function clearDocumentationCover(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("id, cover_media_id, is_published")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  const doc = data as unknown as {
    id: string;
    cover_media_id: string | null;
    is_published: boolean;
  } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");
  if (!doc.cover_media_id) return;
  if (doc.is_published) {
    throw new Error("Sampul tidak bisa dihapus selama dokumentasi dipublikasikan. Jadikan draft dulu.");
  }

  const { error: updateError } = await supabase
    .from("documentation")
    .update({ cover_media_id: null, updated_at: nowIso() })
    .eq("id", id);
  if (updateError) throw updateError;

  await cleanupMediaIfUnreferenced(supabase, doc.cover_media_id);
}

export async function setDocumentationCoverFromPhoto(input: {
  documentationId: string;
  photoId: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: photoData, error: photoError } = await supabase
    .from("documentation_photos")
    .select("id, documentation_id, media_id")
    .eq("id", input.photoId)
    .eq("documentation_id", input.documentationId)
    .maybeSingle();
  if (photoError) throw photoError;
  const photo = photoData as unknown as { media_id: string } | null;
  if (!photo) throw new Error("Foto tidak ditemukan pada dokumentasi ini.");

  const { data: docData, error: docError } = await supabase
    .from("documentation")
    .select("id, cover_media_id")
    .eq("id", input.documentationId)
    .maybeSingle();
  if (docError) throw docError;
  const doc = docData as unknown as { cover_media_id: string | null } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");
  if (doc.cover_media_id === photo.media_id) return;

  const { error: updateError } = await supabase
    .from("documentation")
    .update({ cover_media_id: photo.media_id, updated_at: nowIso() })
    .eq("id", input.documentationId);
  if (updateError) throw updateError;

  await cleanupMediaIfUnreferenced(supabase, doc.cover_media_id);
}

export async function addDocumentationPhoto(input: {
  documentationId: string;
  upload: UploadReference;
  alt: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const media = await registerUploadedMedia(supabase, input.upload, {
    kind: "image",
    folders: ["documentation"],
  });

  try {
    const { data: lastData, error: lastError } = await supabase
      .from("documentation_photos")
      .select("position")
      .eq("documentation_id", input.documentationId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lastError) throw lastError;
    const last = lastData as unknown as { position: number } | null;

    const { error } = await supabase.from("documentation_photos").insert({
      documentation_id: input.documentationId,
      media_id: media.mediaId,
      alt: input.alt,
      position: (last?.position ?? -1) + 1,
    });
    if (error) throw error;

    await touchDocumentation(supabase, input.documentationId);
  } catch (error) {
    await cleanupMediaIfUnreferenced(supabase, media.mediaId).catch(() => undefined);
    throw error;
  }
}

export async function updateDocumentationPhoto(input: {
  documentationId: string;
  photoId: string;
  alt: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation_photos")
    .update({ alt: input.alt })
    .eq("id", input.photoId)
    .eq("documentation_id", input.documentationId)
    .select("id");
  if (error) throw error;
  if (rowsOf<{ id: string }>(data).length === 0) {
    throw new Error("Foto tidak ditemukan pada dokumentasi ini.");
  }
  await touchDocumentation(supabase, input.documentationId);
}

export async function moveDocumentationPhoto(input: {
  documentationId: string;
  photoId: string;
  direction: Direction;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation_photos")
    .select("id, position")
    .eq("documentation_id", input.documentationId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;

  const photos = rowsOf<{ id: string; position: number }>(data);
  const index = photos.findIndex((photo) => photo.id === input.photoId);
  const pair = swapByIndex(photos, index, input.direction);
  if (!pair) return;

  const [first, second] = pair;
  const firstUpdate = await supabase
    .from("documentation_photos")
    .update({ position: second.position })
    .eq("id", first.id);
  if (firstUpdate.error) throw firstUpdate.error;

  const secondUpdate = await supabase
    .from("documentation_photos")
    .update({ position: first.position })
    .eq("id", second.id);
  if (secondUpdate.error) throw secondUpdate.error;

  await touchDocumentation(supabase, input.documentationId);
}

export async function removeDocumentationPhoto(input: {
  documentationId: string;
  photoId: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation_photos")
    .select("id, media_id")
    .eq("id", input.photoId)
    .eq("documentation_id", input.documentationId)
    .maybeSingle();
  if (error) throw error;
  const photo = data as unknown as { id: string; media_id: string } | null;
  if (!photo) throw new Error("Foto tidak ditemukan pada dokumentasi ini.");

  const { error: deleteError } = await supabase
    .from("documentation_photos")
    .delete()
    .eq("id", photo.id);
  if (deleteError) throw deleteError;

  await cleanupMediaIfUnreferenced(supabase, photo.media_id);
  await touchDocumentation(supabase, input.documentationId);
}

export async function setDocumentationVideo(input: {
  documentationId: string;
  upload: UploadReference;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("id, video_media_id")
    .eq("id", input.documentationId)
    .maybeSingle();
  if (error) throw error;
  const doc = data as unknown as { id: string; video_media_id: string | null } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");

  const media = await registerUploadedMedia(supabase, input.upload, {
    kind: "video",
    folders: ["videos"],
  });

  try {
    const { error: updateError } = await supabase
      .from("documentation")
      .update({ video_media_id: media.mediaId, updated_at: nowIso() })
      .eq("id", doc.id);
    if (updateError) throw updateError;
  } catch (errorUpdate) {
    await cleanupMediaIfUnreferenced(supabase, media.mediaId).catch(() => undefined);
    throw errorUpdate;
  }

  await cleanupMediaIfUnreferenced(supabase, doc.video_media_id);
}

export async function removeDocumentationVideo(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("documentation")
    .select("id, video_media_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  const doc = data as unknown as { id: string; video_media_id: string | null } | null;
  if (!doc) throw new Error("Dokumentasi tidak ditemukan.");
  if (!doc.video_media_id) return;

  const { error: updateError } = await supabase
    .from("documentation")
    .update({ video_media_id: null, updated_at: nowIso() })
    .eq("id", id);
  if (updateError) throw updateError;

  await cleanupMediaIfUnreferenced(supabase, doc.video_media_id);
}

/* ========================================================================== */
/* Jadwal                                                                      */
/* ========================================================================== */

function mapScheduleRow(row: RunSessionRow): ScheduleItem {
  return {
    id: row.id,
    day: row.day,
    title: row.title,
    time: row.time,
    distance: row.distance,
    meetingPoint: row.meeting_point,
    mapsUrl: row.maps_url ?? undefined,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
    createdAt: row.created_at,
  };
}

export async function listScheduleAdmin(): Promise<ScheduleItem[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("run_sessions")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return rowsOf<RunSessionRow>(data).map(mapScheduleRow);
}

export async function createScheduleItem(input: {
  day: string;
  title: string;
  time: string;
  distance: string;
  meetingPoint: string;
  mapsUrl: string;
  isPublished: boolean;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const sortOrder = await nextSortOrder(supabase, "run_sessions");
  const { error } = await supabase.from("run_sessions").insert({
    day: input.day,
    title: input.title,
    time: input.time,
    distance: input.distance,
    meeting_point: input.meetingPoint,
    maps_url: input.mapsUrl || null,
    is_published: input.isPublished,
    sort_order: sortOrder,
  });
  if (error) throw error;
}

export async function updateScheduleItem(input: {
  id: string;
  day: string;
  title: string;
  time: string;
  distance: string;
  meetingPoint: string;
  mapsUrl: string;
  isPublished: boolean;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("run_sessions")
    .update({
      day: input.day,
      title: input.title,
      time: input.time,
      distance: input.distance,
      meeting_point: input.meetingPoint,
      maps_url: input.mapsUrl || null,
      is_published: input.isPublished,
      updated_at: nowIso(),
    })
    .eq("id", input.id)
    .select("id");
  if (error) throw error;
  if (rowsOf<{ id: string }>(data).length === 0) {
    throw new Error("Jadwal tidak ditemukan.");
  }
}

export async function deleteScheduleItem(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("run_sessions")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw error;
  if (rowsOf<{ id: string }>(data).length === 0) {
    throw new Error("Jadwal tidak ditemukan.");
  }
}

/* ========================================================================== */
/* Ringkasan dashboard                                                         */
/* ========================================================================== */

export type DashboardStats = {
  gallery: number;
  galleryPublished: number;
  documentation: number;
  documentationPublished: number;
  schedule: number;
  schedulePublished: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseAdmin();
  const [gallery, galleryPublished, documentation, documentationPublished, schedule, schedulePublished] =
    await Promise.all([
      supabase.from("gallery_items").select("id", { count: "exact", head: true }),
      supabase
        .from("gallery_items")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("documentation").select("id", { count: "exact", head: true }),
      supabase
        .from("documentation")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
      supabase.from("run_sessions").select("id", { count: "exact", head: true }),
      supabase
        .from("run_sessions")
        .select("id", { count: "exact", head: true })
        .eq("is_published", true),
    ]);

  for (const result of [
    gallery,
    galleryPublished,
    documentation,
    documentationPublished,
    schedule,
    schedulePublished,
  ]) {
    if (result.error) throw result.error;
  }

  return {
    gallery: gallery.count ?? 0,
    galleryPublished: galleryPublished.count ?? 0,
    documentation: documentation.count ?? 0,
    documentationPublished: documentationPublished.count ?? 0,
    schedule: schedule.count ?? 0,
    schedulePublished: schedulePublished.count ?? 0,
  };
}

export async function moveScheduleItem(input: {
  id: string;
  direction: Direction;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("run_sessions")
    .select("id, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;

  const items = rowsOf<{ id: string; sort_order: number }>(data);
  const index = items.findIndex((item) => item.id === input.id);
  const pair = swapByIndex(items, index, input.direction);
  if (!pair) return;

  const [first, second] = pair;
  const firstUpdate = await supabase
    .from("run_sessions")
    .update({ sort_order: second.sort_order, updated_at: nowIso() })
    .eq("id", first.id);
  if (firstUpdate.error) throw firstUpdate.error;

  const secondUpdate = await supabase
    .from("run_sessions")
    .update({ sort_order: first.sort_order, updated_at: nowIso() })
    .eq("id", second.id);
  if (secondUpdate.error) throw secondUpdate.error;
}
