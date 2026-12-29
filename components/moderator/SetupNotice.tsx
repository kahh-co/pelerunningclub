const ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
];

export default function SetupNotice() {
  return (
    <div className="rounded-[24px] border-2 border-dashed border-ink/30 bg-white p-5 sm:p-7">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
        Setup diperlukan
      </p>
      <h2 className="mt-2 font-display text-3xl font-black uppercase italic leading-none sm:text-4xl">
        Supabase belum tersambung
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Panel moderator butuh database dan Storage Supabase. Selesaikan langkah
        berikut, lalu muat ulang halaman ini.
      </p>

      <ol className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
        <li className="flex gap-3">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-lime">
            1
          </span>
          <span>
            Buat project di Supabase, lalu buka{" "}
            <strong>SQL Editor &gt; New query</strong>.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-lime">
            2
          </span>
          <span>
            Salin seluruh isi{" "}
            <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs font-bold">
              supabase/setup.sql
            </code>{" "}
            dari proyek ini, jalankan, lalu pastikan tabel dan bucket{" "}
            <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs font-bold">
              media
            </code>{" "}
            terbentuk.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-lime">
            3
          </span>
          <span>
            Isi environment variable berikut di{" "}
            <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs font-bold">
              .env.local
            </code>{" "}
            (lokal) atau Vercel Project Settings &gt; Environment Variables.
            <span className="mt-2 flex flex-wrap gap-1.5">
              {ENV_KEYS.map((key) => (
                <code
                  key={key}
                  className="rounded-md bg-ink px-2 py-1 font-mono text-[11px] text-lime"
                >
                  {key}
                </code>
              ))}
            </span>
          </span>
        </li>
        <li className="flex gap-3">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-lime">
            4
          </span>
          <span>
            Jalankan ulang server lokal (atau redeploy di Vercel). Panduan
            lengkap ada di <strong>README.md</strong>.
          </span>
        </li>
      </ol>
    </div>
  );
}

export function LoadErrorNotice({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-[24px] border-2 border-red-700/30 bg-red-50 p-5 text-red-900 sm:p-6"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-700">
        Gagal memuat data
      </p>
      <p className="mt-2 text-sm font-medium leading-relaxed">{message}</p>
      <p className="mt-3 text-xs leading-relaxed text-red-800/80">
        Pastikan file <code className="font-mono font-bold">supabase/setup.sql</code>{" "}
        sudah dijalankan dan environment Supabase di proyek ini benar, lalu muat
        ulang halaman.
      </p>
    </div>
  );
}
