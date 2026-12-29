export type UploadKind = "image" | "video";
export type ImageFolder = "gallery" | "covers" | "documentation";
export type UploadFolder = ImageFolder | "videos";

/** Tiket upload langsung dari browser ke Supabase Storage. */
export type UploadTicket = {
  bucket: string;
  path: string;
  token: string;
};

export type UploadedImage = {
  path: string;
  width: number;
  height: number;
};

export type UploadedVideo = {
  path: string;
};

export const MAX_IMAGE_INPUT_BYTES = 30 * 1024 * 1024;
export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 2560;
export const ACCEPTED_IMAGE_INPUT = "image/jpeg,image/png,image/webp";
export const ACCEPTED_VIDEO_INPUT = "video/mp4,video/webm";
