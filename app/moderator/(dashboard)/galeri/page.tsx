import type { Metadata } from "next";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import GalleryManager from "@/components/moderator/GalleryManager";
import SetupNotice, { LoadErrorNotice } from "@/components/moderator/SetupNotice";
import { listGalleryItems } from "@/lib/data/admin";
import { describeError } from "@/lib/forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { GalleryItem } from "@/lib/types";

export const metadata: Metadata = {
  title: "Galeri",
};

export default async function ModeratorGalleryPage() {
  const configured = isSupabaseConfigured();
  let items: GalleryItem[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      items = await listGalleryItems();
    } catch (error) {
      console.error("[moderator] list gallery:", error);
      loadError = describeError(error, "Gagal memuat data galeri.");
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Konten Publik"
        title="Galeri"
        description="Upload foto kegiatan Pelerun Club. Foto dikompres otomatis ke WebP sebelum diunggah agar situs tetap cepat dibuka."
      />

      {!configured ? (
        <SetupNotice />
      ) : loadError ? (
        <LoadErrorNotice message={loadError} />
      ) : (
        <GalleryManager items={items} />
      )}
    </>
  );
}
