"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[moderator] error:", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-[24px] border-2 border-red-700/30 bg-red-50 p-6 text-red-900 sm:p-8"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-700">
        Terjadi kesalahan
      </p>
      <h1 className="mt-2 font-display text-4xl font-black uppercase italic leading-none">
        Panel gagal dimuat
      </h1>
      <p className="mt-4 text-sm leading-relaxed">
        Ada masalah saat mengambil data dari server. Coba muat ulang halaman ini.
        Kalau masih gagal, periksa environment Supabase dan pastikan file{" "}
        <code className="rounded bg-red-900/10 px-1.5 py-0.5 font-mono text-xs font-bold">
          supabase/setup.sql
        </code>{" "}
        sudah dijalankan.
      </p>
      {error.digest ? (
        <p className="mt-3 text-xs text-red-800/70">
          Kode kesalahan: <span className="font-mono">{error.digest}</span>
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Coba lagi
        </button>
        <Link
          href="/moderator"
          className="btn border-red-700/30 text-red-900 hover:bg-red-900 hover:text-white"
        >
          Kembali ke ringkasan
        </Link>
      </div>
    </div>
  );
}
