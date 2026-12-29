import "server-only";
import { revalidatePath } from "next/cache";

/** Segarkan homepage, semua halaman detail dokumentasi, sitemap, dan data panel moderator. */
export function revalidatePublicContent(): void {
  revalidatePath("/");
  revalidatePath("/dokumentasi/[slug]", "page");
  revalidatePath("/sitemap.xml");
  // Supaya daftar/ringkasan di panel moderator ikut mendapat data terbaru.
  revalidatePath("/moderator", "layout");
}
