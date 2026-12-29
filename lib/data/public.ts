import "server-only";
import { cache } from "react";
import { fallbackSchedule } from "@/content/schedule";
import { getSupabaseAdminOrNull } from "@/lib/supabase/admin";
import { mediaPublicUrl } from "@/lib/supabase/config";
import type {
  Documentation,
  DocumentationSummary,
  DocumentationType,
  Photo,
  RunSession,
} from "@/lib/types";
import {
  fetchMediaMap,
  type DocumentationPhotoRow,
  type DocumentationRow,
  type GalleryRow,
  type RunSessionRow,
} from "./rows";

export const getPublishedGallery = cache(async (): Promise<Photo[]> => {
  const supabase = getSupabaseAdminOrNull();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;

    const items = (data ?? []) as unknown as GalleryRow[];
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
          src: mediaPublicUrl(file.storage_path),
          alt: item.alt,
          width: file.width ?? undefined,
          height: file.height ?? undefined,
        },
      ];
    });
  } catch (error) {
    console.error("[data] gagal memuat galeri:", error);
    return [];
  }
});

export const getPublishedDocumentationSummaries = cache(
  async (): Promise<DocumentationSummary[]> => {
    const supabase = getSupabaseAdminOrNull();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from("documentation")
        .select("*")
        .eq("is_published", true)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;

      const docs = (data ?? []) as unknown as DocumentationRow[];
      const media = await fetchMediaMap(
        supabase,
        docs.map((doc) => doc.cover_media_id),
      );

      return docs.flatMap((doc) => {
        const cover = doc.cover_media_id ? media.get(doc.cover_media_id) : null;
        if (!cover) return [];
        return [
          {
            id: doc.id,
            slug: doc.slug,
            type: doc.type as DocumentationType,
            title: doc.title,
            date: doc.date,
            summary: doc.summary,
            cover: mediaPublicUrl(cover.storage_path),
          },
        ];
      });
    } catch (error) {
      console.error("[data] gagal memuat daftar dokumentasi:", error);
      return [];
    }
  },
);

export const getPublishedDocumentationBySlug = cache(
  async (slug: string): Promise<Documentation | null> => {
    const supabase = getSupabaseAdminOrNull();
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from("documentation")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (error) throw error;

      const doc = data as unknown as DocumentationRow | null;
      if (!doc) return null;

      const [files, photoResult] = await Promise.all([
        fetchMediaMap(supabase, [doc.cover_media_id, doc.video_media_id]),
        supabase
          .from("documentation_photos")
          .select("*")
          .eq("documentation_id", doc.id)
          .order("position", { ascending: true })
          .order("created_at", { ascending: true }),
      ]);
      if (photoResult.error) throw photoResult.error;

      const cover = doc.cover_media_id ? files.get(doc.cover_media_id) : null;
      if (!cover) return null;

      const photoRows = (photoResult.data ?? []) as unknown as DocumentationPhotoRow[];
      const photoMedia = await fetchMediaMap(
        supabase,
        photoRows.map((row) => row.media_id),
      );

      const photos: Photo[] = photoRows.flatMap((row) => {
        const file = photoMedia.get(row.media_id);
        if (!file) return [];
        return [
          {
            id: row.id,
            src: mediaPublicUrl(file.storage_path),
            alt: row.alt,
            width: file.width ?? undefined,
            height: file.height ?? undefined,
          },
        ];
      });

      const uploadedVideo = doc.video_media_id
        ? files.get(doc.video_media_id)
        : null;
      const videoUrl =
        (uploadedVideo ? mediaPublicUrl(uploadedVideo.storage_path) : "") ||
        doc.video_url ||
        undefined;

      return {
        id: doc.id,
        slug: doc.slug,
        type: doc.type as DocumentationType,
        title: doc.title,
        date: doc.date,
        summary: doc.summary,
        cover: mediaPublicUrl(cover.storage_path),
        photos,
        videoUrl,
      };
    } catch (error) {
      console.error("[data] gagal memuat detail dokumentasi:", error);
      return null;
    }
  },
);

export const getPublishedSchedule = cache(async (): Promise<RunSession[]> => {
  const supabase = getSupabaseAdminOrNull();
  if (!supabase) return fallbackSchedule;

  try {
    const { data, error } = await supabase
      .from("run_sessions")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;

    const rows = (data ?? []) as unknown as RunSessionRow[];
    return rows.map((row) => ({
      id: row.id,
      day: row.day,
      title: row.title,
      time: row.time,
      distance: row.distance,
      meetingPoint: row.meeting_point,
      mapsUrl: row.maps_url ?? undefined,
    }));
  } catch (error) {
    console.error("[data] gagal memuat jadwal:", error);
    return fallbackSchedule;
  }
});
