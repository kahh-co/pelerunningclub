import type { DocumentationType } from "./types";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const adminDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** Format tanggal ISO `YYYY-MM-DD` menjadi teks Indonesia, contoh "20 Desember 2026". */
export function formatDocumentationDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return dateFormatter.format(date);
}

/** Format timestamp database menjadi tanggal + jam WIB untuk panel moderator. */
export function formatAdminDate(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return `${adminDateFormatter.format(date)} WIB`;
}

export const documentationTypeLabel: Record<DocumentationType, string> = {
  video: "Video",
  album: "Album",
  event: "Event",
};

/** Ubah judul menjadi slug URL yang aman, contoh "Long Run + Ngopi" -> "long-run-ngopi". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Tanggal hari ini (YYYY-MM-DD) menurut zona waktu tertentu; default WIB. */
export function todayIsoDate(timeZone = "Asia/Jakarta"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value.toLocaleString("id-ID", {
    maximumFractionDigits: exponent === 0 ? 0 : value >= 10 ? 0 : 1,
  })} ${units[exponent]}`;
}
