"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";

const navItems = [
  { href: "/moderator", label: "Ringkasan", exact: true },
  { href: "/moderator/galeri", label: "Galeri", exact: false },
  { href: "/moderator/dokumentasi", label: "Dokumentasi", exact: false },
  { href: "/moderator/jadwal", label: "Jadwal", exact: false },
];

export default function AdminHeader({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-paper/10 bg-ink text-paper shadow-[0_4px_0_0_var(--color-lime)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 py-3">
          <Link
            href="/moderator"
            className="flex min-w-0 items-center gap-2.5"
            aria-label="Panel Moderator Pelerun"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-lime font-display text-xl font-black italic leading-none text-ink"
            >
              P
            </span>
            <span className="truncate font-display text-2xl font-black uppercase italic leading-none">
              Pelerun<span className="text-lime">/</span>mod
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <p className="hidden max-w-[220px] truncate text-xs text-paper/55 xl:block">
              {email}
            </p>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm border-paper/25 text-paper hover:bg-lime hover:text-ink"
            >
              Lihat situs
              <span aria-hidden="true">↗</span>
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="btn btn-sm border-transparent text-paper/75 hover:bg-paper/10 hover:text-lime"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        <nav
          aria-label="Navigasi panel moderator"
          className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pb-2"
        >
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "bg-lime text-ink"
                    : "text-paper/70 hover:bg-paper/10 hover:text-paper"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
