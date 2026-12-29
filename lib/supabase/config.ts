export function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
}

export function getSupabaseAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    ""
  ).trim();
}

export function getStorageBucket(): string {
  return (process.env.SUPABASE_STORAGE_BUCKET ?? "").trim() || "media";
}

/**
 * Supabase dianggap siap jika URL, anon/publishable key (untuk upload dari
 * browser), dan service role/secret key (untuk server) tersedia.
 */
export function isSupabaseConfigured(): boolean {
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    ""
  ).trim();
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey() && serviceKey);
}

/** URL publik file di bucket Storage. String kosong jika belum dikonfigurasi. */
export function mediaPublicUrl(storagePath: string | null | undefined): string {
  if (!storagePath) return "";
  const base = getSupabaseUrl();
  if (!base) return "";
  const bucket = getStorageBucket();
  const encodedPath = storagePath
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${base}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath}`;
}
