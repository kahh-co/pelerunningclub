import AdminHeader from "@/components/moderator/AdminHeader";
import { requireModerator } from "@/lib/auth/moderator";

export default async function ModeratorDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await requireModerator();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <AdminHeader email={session.email} />
      <main
        id="konten"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8 lg:py-10"
      >
        {children}
      </main>
      <footer className="border-t border-ink/10 px-4 py-5 text-center text-xs text-muted sm:px-6">
        Panel Moderator Pelerun Club · perubahan langsung tampil di situs publik
        setelah disimpan.
      </footer>
    </div>
  );
}
