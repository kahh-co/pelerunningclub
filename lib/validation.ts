import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const optionalUrl = z
  .string()
  .trim()
  .max(500, "URL maksimal 500 karakter.")
  .refine((value) => value === "" || isHttpUrl(value), "URL harus diawali http:// atau https://.");

const slugField = z
  .string()
  .trim()
  .max(80, "Slug maksimal 80 karakter.")
  .refine(
    (value) => value === "" || SLUG_REGEX.test(value),
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
  );

const dateField = z
  .string()
  .trim()
  .regex(DATE_REGEX, "Tanggal tidak valid.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  }, "Tanggal tidak valid.");

const uploadRefSchema = z.object({
  path: z.string().trim().min(1, "File upload tidak valid.").max(300),
  width: z.number().int().positive().max(20000).optional(),
  height: z.number().int().positive().max(20000).optional(),
});

const altField = z
  .string()
  .trim()
  .min(3, "Tulis deskripsi foto minimal 3 karakter.")
  .max(220, "Deskripsi foto maksimal 220 karakter.");

const directionSchema = z.enum(["up", "down"]);

/* ---------------------------------- Auth ---------------------------------- */

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email wajib diisi.").max(200),
  password: z.string().min(1, "Password wajib diisi.").max(200),
  next: z.string().optional().default(""),
});

/* --------------------------------- Upload --------------------------------- */

export const uploadTicketSchema = z.object({
  kind: z.enum(["image", "video"]),
  folder: z.enum(["gallery", "covers", "documentation", "videos"]),
  mimeType: z.string().trim().min(1).max(80),
  sizeBytes: z.number().int().positive(),
});

/* --------------------------------- Galeri --------------------------------- */

export const galleryCreateSchema = z.object({
  upload: uploadRefSchema,
  alt: altField,
});

export const galleryUpdateSchema = z.object({
  id: z.string().uuid("ID galeri tidak valid."),
  alt: altField,
  isPublished: z.boolean(),
});

/* ------------------------------ Dokumentasi ------------------------------- */

const documentationFields = {
  type: z.enum(["video", "album", "event"], {
    message: "Tipe dokumentasi tidak valid.",
  }),
  title: z
    .string()
    .trim()
    .min(2, "Judul minimal 2 karakter.")
    .max(140, "Judul maksimal 140 karakter."),
  slug: slugField,
  date: dateField,
  summary: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter.")
    .max(700, "Ringkasan maksimal 700 karakter."),
  videoUrl: optionalUrl,
};

export const documentationCreateSchema = z.object(documentationFields);

export const documentationUpdateSchema = z.object({
  id: z.string().uuid("ID dokumentasi tidak valid."),
  ...documentationFields,
  isPublished: z.boolean(),
});

export const docPhotoAddSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  upload: uploadRefSchema,
  alt: altField,
});

export const docPhotoUpdateSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  photoId: z.string().uuid("ID foto tidak valid."),
  alt: altField,
});

export const docPhotoMoveSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  photoId: z.string().uuid("ID foto tidak valid."),
  direction: directionSchema,
});

export const docPhotoRemoveSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  photoId: z.string().uuid("ID foto tidak valid."),
});

export const docIdSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
});

export const docCoverFromPhotoSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  photoId: z.string().uuid("ID foto tidak valid."),
});

export const docCoverUploadSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  upload: uploadRefSchema,
});

export const docVideoUploadSchema = z.object({
  documentationId: z.string().uuid("ID dokumentasi tidak valid."),
  upload: uploadRefSchema,
});

/* --------------------------------- Jadwal --------------------------------- */

const scheduleFields = {
  day: z.string().trim().min(2, "Hari minimal 2 karakter.").max(24, "Hari maksimal 24 karakter."),
  title: z
    .string()
    .trim()
    .min(2, "Nama sesi minimal 2 karakter.")
    .max(80, "Nama sesi maksimal 80 karakter."),
  time: z.string().trim().regex(TIME_REGEX, "Format jam harus HH:MM, contoh 06:00."),
  distance: z
    .string()
    .trim()
    .min(1, "Jarak wajib diisi.")
    .max(30, "Jarak maksimal 30 karakter."),
  meetingPoint: z
    .string()
    .trim()
    .min(2, "Titik kumpul minimal 2 karakter.")
    .max(160, "Titik kumpul maksimal 160 karakter."),
  mapsUrl: optionalUrl,
  isPublished: z.boolean(),
};

export const scheduleCreateSchema = z.object(scheduleFields);

export const scheduleUpdateSchema = z.object({
  id: z.string().uuid("ID jadwal tidak valid."),
  ...scheduleFields,
});

export const idSchema = z.string().uuid("ID tidak valid.");
export const moveSchema = z.object({
  id: z.string().uuid("ID tidak valid."),
  direction: directionSchema,
});

export function validationMessages(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return {
    message: "Periksa kembali isian yang ditandai.",
    fieldErrors,
  };
}

export type UploadReference = z.infer<typeof uploadRefSchema>;
export type UploadTicketInput = z.infer<typeof uploadTicketSchema>;
