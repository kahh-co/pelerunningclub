import type { Metadata } from "next";
import AdminPageHeader from "@/components/moderator/AdminPageHeader";
import DocumentationCreateForm from "@/components/moderator/DocumentationCreateForm";
import SetupNotice from "@/components/moderator/SetupNotice";
import { todayIsoDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Tambah Dokumentasi",
};

export default function NewDocumentationPage() {
  const configured = isSupabaseConfigured();

  return (
    <>
      <AdminPageHeader
        backHref="/moderator/dokumentasi"
        backLabel="Semua dokumentasi"
        eyebrow="Dokumentasi"
        title="Tambah Dokumentasi"
        description="Mulai dari informasi dasar. Dokumentasi baru selalu disimpan sebagai draft, jadi aman untuk disiapkan dulu sebelum tayang."
      />

      {!configured ? (
        <SetupNotice />
      ) : (
        <DocumentationCreateForm defaultDate={todayIsoDate()} />
      )}
    </>
  );
}
