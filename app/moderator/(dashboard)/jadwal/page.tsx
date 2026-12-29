import type { Metadata } from "next";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import ScheduleManager from "@/components/moderator/ScheduleManager";
import SetupNotice, { LoadErrorNotice } from "@/components/moderator/SetupNotice";
import { listScheduleAdmin } from "@/lib/data/admin";
import { describeError } from "@/lib/forms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ScheduleItem } from "@/lib/types";

export const metadata: Metadata = {
  title: "Jadwal",
};

export default async function ModeratorSchedulePage() {
  const configured = isSupabaseConfigured();
  let items: ScheduleItem[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      items = await listScheduleAdmin();
    } catch (error) {
      console.error("[moderator] list schedule:", error);
      loadError = describeError(error, "Gagal memuat jadwal lari.");
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Konten Publik"
        title="Jadwal Lari"
        description="Atur sesi lari rutin Pelerun Club. Tambah, ubah, urutkan, atau sembunyikan sesi—perubahan langsung tampil di bagian Jadwal homepage."
      />

      {!configured ? (
        <SetupNotice />
      ) : loadError ? (
        <LoadErrorNotice message={loadError} />
      ) : (
        <ScheduleManager items={items} />
      )}
    </>
  );
}
