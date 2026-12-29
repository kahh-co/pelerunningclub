import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export type MediaRow = {
  id: string;
  kind: "image" | "video";
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  created_at: string;
};

export type GalleryRow = {
  id: string;
  media_id: string;
  alt: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type DocumentationRow = {
  id: string;
  slug: string;
  type: "video" | "album" | "event";
  title: string;
  date: string;
  summary: string;
  cover_media_id: string | null;
  video_media_id: string | null;
  video_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type DocumentationPhotoRow = {
  id: string;
  documentation_id: string;
  media_id: string;
  alt: string;
  position: number;
  created_at: string;
};

export type RunSessionRow = {
  id: string;
  day: string;
  title: string;
  time: string;
  distance: string;
  meeting_point: string;
  maps_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

/** Ambil banyak baris `media` sekaligus, dikembalikan sebagai Map berdasarkan id. */
export async function fetchMediaMap(
  supabase: SupabaseClient,
  ids: Array<string | null | undefined>,
): Promise<Map<string, MediaRow>> {
  const uniqueIds = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await supabase.from("media").select("*").in("id", uniqueIds);
  if (error) throw error;

  const rows = (data ?? []) as unknown as MediaRow[];
  return new Map(rows.map((row) => [row.id, row]));
}
