import "server-only";
import { getModeratorSession } from "@/lib/auth/moderator";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Semua Server Action moderator wajib memanggil ini. Proxy hanya melakukan
 * pengecekan optimistis; otorisasi sebenarnya terjadi di dekat data.
 */
export async function checkModeratorAction(): Promise<string | null> {
  const session = await getModeratorSession();
  if (!session) {
    return "Sesi moderator sudah berakhir. Silakan masuk lagi.";
  }
  if (!isSupabaseConfigured()) {
    return "Supabase belum dikonfigurasi. Lengkapi environment variable Supabase terlebih dahulu.";
  }
  return null;
}
