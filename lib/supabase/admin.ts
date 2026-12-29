import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseUrl, isSupabaseConfigured } from "./config";

let cachedClient: SupabaseClient | null = null;
let cachedSignature = "";

/**
 * Client Supabase khusus server dengan service role/secret key.
 * Jangan pernah mengimpor modul ini dari Client Component.
 */
export function getSupabaseAdminOrNull(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;

  const url = getSupabaseUrl();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    ""
  ).trim();
  const signature = `${url}|${serviceKey}`;

  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedSignature = signature;
  }

  return cachedClient;
}

export function getSupabaseAdmin(): SupabaseClient {
  const client = getSupabaseAdminOrNull();
  if (!client) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return client;
}
