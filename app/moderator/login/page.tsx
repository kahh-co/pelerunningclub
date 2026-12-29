import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/moderator/LoginForm";
import { getModeratorSession } from "@/lib/auth/moderator";
import { isAuthConfigured } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Masuk Moderator",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

const highlights = [
  "Upload foto ke Galeri dan Dokumentasi",
  "Kelola album, sampul, dan video recap",
  "Perbarui jadwal lari tanpa buka kode",
];

export default async function ModeratorLoginPage({ searchParams }: LoginPageProps) {
  const session = await getModeratorSession();
  if (session) redirect("/moderator");

  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : "";
  const authReady = isAuthConfigured();
  const supabaseReady = isSupabaseConfigured();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-10 text-paper sm:px-6 sm:py-14">
      <div
        aria-hidden="true"
        className="pattern-dots-lime pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 size-72 rounded-full bg-lime/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-lime/10 blur-3xl"
      />

      <div className="relative grid w-full max-w-5xl gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
        <div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-paper/70 transition-colors hover:text-lime"
          >
            <span aria-hidden="true">←</span>
            Balik ke pelerun.club
          </Link>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-lime">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
            Panel Moderator
          </p>

          <h1 className="mt-5 text-balance font-display text-[clamp(3rem,7vw,5.2rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em]">
            Jaga cerita lari
            <br />
            <span className="text-lime">tetap rapi.</span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-relaxed text-paper/70 sm:text-base">
            Satu tempat buat masukin foto galeri, nulis dokumentasi kegiatan,
            upload video recap, dan update jadwal lari Pelerun Club.
          </p>

          <ul className="mt-7 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-paper/85">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-lime text-[11px] font-black text-ink"
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <section
          aria-labelledby="login-title"
          className="rounded-[28px] border-2 border-lime bg-paper p-5 text-ink shadow-[10px_10px_0_0_rgba(215,255,0,0.35)] sm:p-8"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
            Akses terbatas
          </p>
          <h2
            id="login-title"
            className="mt-2 font-display text-4xl font-black uppercase italic leading-none sm:text-5xl"
          >
            Masuk Moderator
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Pakai akun moderator yang sudah diatur di environment. Nggak ada
            pendaftaran akun di sini.
          </p>

          {!authReady ? (
            <div className="mt-5 rounded-xl border-2 border-amber-500/40 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950">
              <p className="font-bold uppercase tracking-[0.12em]">
                Login belum dikonfigurasi
              </p>
              <p className="mt-1.5">
                Jalankan <code className="font-mono font-bold">npm run auth:setup</code>{" "}
                lalu isi <code className="font-mono">MODERATOR_EMAIL</code>,{" "}
                <code className="font-mono">MODERATOR_PASSWORD_HASH</code>, dan{" "}
                <code className="font-mono">AUTH_SECRET</code> di{" "}
                <code className="font-mono">.env.local</code> atau Vercel.
              </p>
            </div>
          ) : null}

          {authReady && !supabaseReady ? (
            <p className="mt-5 rounded-xl border-2 border-amber-500/40 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-950">
              Login sudah aktif, tapi Supabase belum dikonfigurasi. Setelah masuk,
              panel akan menampilkan langkah setup database dan Storage.
            </p>
          ) : null}

          <LoginForm nextPath={nextPath} disabled={!authReady} />
        </section>
      </div>
    </main>
  );
}
