"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type NavLink = {
  href: string;
  label: string;
};

type MobileMenuProps = {
  links: NavLink[];
  joinHref: string;
};

/**
 * Menu HP (FR-02):
 * - Tombol membuka/menutup panel dan mengumumkan status lewat aria-expanded.
 * - Escape menutup menu dan mengembalikan fokus ke tombol.
 * - Fokus pindah ke tautan pertama saat dibuka.
 * - Semua tautan menutup menu setelah dipilih.
 */
export default function MobileMenu({ links, joinHref }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const firstLink = panelRef.current?.querySelector<HTMLElement>("a");
    firstLink?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="menu-hp"
        aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
        onClick={() => setOpen((value) => !value)}
        className="group inline-flex size-11 items-center justify-center rounded-full border-2 border-paper/25 text-paper transition-colors duration-200 hover:border-lime hover:bg-lime hover:text-ink active:scale-95 lg:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className={`size-5 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
        >
          {open ? (
            <>
              <path d="M6 6l12 12" />
              <path d="M18 6L6 18" />
            </>
          ) : (
            <>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </>
          )}
        </svg>
      </button>

      <div
        id="menu-hp"
        ref={panelRef}
        hidden={!open}
        className="animate-menu-in absolute inset-x-0 top-full z-50 border-b-2 border-lime bg-ink shadow-[0_30px_50px_rgba(0,0,0,0.55)] lg:hidden"
      >
        <nav
          aria-label="Navigasi seluler"
          className="mx-auto max-w-[1280px] px-5 py-4 sm:px-8"
        >
          <ul className="flex flex-col">
            {links.map((link, index) => (
              <li
                key={link.href}
                className="animate-menu-item"
                style={{ animationDelay: `${60 + index * 45}ms` }}
              >
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="group flex min-h-14 items-center justify-between gap-4 border-b border-paper/10 px-1 font-display text-[2rem] font-extrabold uppercase leading-none text-paper transition-colors duration-200 hover:text-lime"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="font-sans text-base font-bold text-lime transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={joinHref}
            onClick={closeMenu}
            className="group mt-4 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 font-display text-2xl font-extrabold uppercase leading-none text-ink transition-all duration-200 hover:bg-paper active:scale-[0.98]"
          >
            Gabung Yuk!
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </nav>
      </div>
    </>
  );
}
