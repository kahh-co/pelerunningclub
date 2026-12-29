export type Photo = {
  id: string;
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type DocumentationType = "video" | "album" | "event";

/** Data dokumentasi yang siap ditampilkan di halaman publik. */
export type DocumentationSummary = {
  id: string;
  slug: string;
  type: DocumentationType;
  title: string;
  /** Tanggal ISO `YYYY-MM-DD`. */
  date: string;
  summary: string;
  cover: string;
};

export type Documentation = DocumentationSummary & {
  photos: Photo[];
  videoUrl?: string;
};

export type RunSession = {
  id: string;
  day: string;
  title: string;
  /** Format "HH:MM", WIB. */
  time: string;
  /** Contoh: "5–8 KM". */
  distance: string;
  meetingPoint: string;
  mapsUrl?: string;
};

/* -------------------------------------------------------------------------- */
/* Tipe khusus panel moderator                                                 */
/* -------------------------------------------------------------------------- */

export type GalleryItem = {
  id: string;
  mediaId: string;
  src: string;
  alt: string;
  sortOrder: number;
  isPublished: boolean;
  width?: number;
  height?: number;
  createdAt: string;
};

export type DocumentationPhoto = {
  id: string;
  mediaId: string;
  src: string;
  alt: string;
  position: number;
  width?: number;
  height?: number;
};

export type DocumentationDetail = {
  id: string;
  slug: string;
  type: DocumentationType;
  title: string;
  date: string;
  summary: string;
  isPublished: boolean;
  cover: { mediaId: string; src: string; width?: number; height?: number } | null;
  video: {
    mediaId: string;
    src: string;
    sizeBytes: number;
    mimeType: string;
  } | null;
  videoUrl: string | null;
  photos: DocumentationPhoto[];
  createdAt: string;
  updatedAt: string;
};

export type ScheduleItem = RunSession & {
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
};
