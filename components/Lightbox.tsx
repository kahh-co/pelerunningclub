"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import type { Photo } from "@/lib/types";
import { useRevealChildren } from "./RevealGroup";

const aspectClasses = [
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[10/13]",
  "aspect-square",
  "aspect-[4/5]",
  "aspect-[20/19]",
  "aspect-[4/5]",
  "aspect-square",
];

type LightboxProps = {
  photos: Photo[];
  /** Judul yang tampil di pojok lightbox; default "Galeri Pelerun". */
  title?: string;
};

/**
 * Grid galeri + lightbox (FR-06).
 * - Grid responsif (2 kolom di HP, 3 kolom di desktop).
 * - Klik/tap foto membuka lightbox dengan tombol sebelumnya, berikutnya, tutup.
 * - Keyboard: Esc menutup, ←/→ berpindah foto, Tab terkunci di dalam dialog.
 * - Fokus kembali ke foto pemicu setelah lightbox ditutup.
 */
export default function Lightbox({ photos, title = "Galeri Pelerun" }: LightboxProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useRevealChildren(listRef, { stagger: 55, threshold: 0.05 });

  const total = photos.length;
  const isOpen = openIndex !== null;
  const activePhoto = openIndex !== null ? (photos[openIndex] ?? null) : null;

  const showPrev = useCallback(() => {
    setOpenIndex((current) =>
      current === null ? current : (current - 1 + total) % total,
    );
  }, [total]);

  const showNext = useCallback(() => {
    setOpenIndex((current) =>
      current === null ? current : (current + 1) % total,
    );
  }, [total]);

  const close = useCallback(() => {
    if (openIndex === null) return;
    const trigger = triggerRefs.current[openIndex];
    setOpenIndex(null);
    window.requestAnimationFrame(() => trigger?.focus());
  }, [openIndex]);

  // Kunci gulir halaman dan pindahkan fokus ke tombol tutup saat lightbox terbuka.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Keyboard: Esc, panah kiri/kanan, dan jebakan fokus Tab di dalam dialog.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrev();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
        return;
      }
      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const inside = active instanceof Node && dialog.contains(active);

        if (event.shiftKey) {
          if (!inside || active === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (!inside || active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close, showPrev, showNext]);

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null) return;

    const end = event.changedTouches[0]?.clientX;
    if (typeof end !== "number") return;

    const delta = end - start;
    if (Math.abs(delta) > 48) {
      if (delta > 0) {
        showPrev();
      } else {
        showNext();
      }
    }
  }

  return (
    <>
      <ul ref={listRef} className="columns-2 gap-3 sm:gap-5 lg:columns-3">
        {photos.map((photo, index) => (
          <li key={photo.id} className="mb-3 break-inside-avoid sm:mb-5">
            <button
              ref={(node) => {
                triggerRefs.current[index] = node;
              }}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Perbesar foto: ${photo.alt}`}
              aria-haspopup="dialog"
              className="group relative block w-full overflow-hidden rounded-[22px] border-2 border-ink/10 bg-ink text-left transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[8px_8px_0_0_var(--color-ink)] focus-visible:shadow-[8px_8px_0_0_var(--color-ink)] active:translate-y-0"
            >
              <div
                className={`relative w-full overflow-hidden ${
                  aspectClasses[index % aspectClasses.length]
                }`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-paper/90 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-colors duration-200 group-hover:bg-lime"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
                  </svg>
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-3 hidden translate-y-2 items-center gap-1.5 rounded-full bg-lime px-3 py-1.5 font-display text-sm font-extrabold uppercase italic leading-none text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:inline-flex"
                >
                  Perbesar
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {isOpen && activePhoto && openIndex !== null
        ? createPortal(
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lightbox-title"
              aria-describedby="lightbox-caption"
              className="animate-lightbox-fade fixed inset-0 z-[100] flex flex-col bg-ink/95 text-paper backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    id="lightbox-title"
                    className="font-display text-xl font-black uppercase italic leading-none text-lime sm:text-2xl"
                  >
                    {title}
                  </span>
                  <span
                    aria-live="polite"
                    className="rounded-full border border-paper/20 px-2.5 py-1 text-xs font-bold tracking-[0.14em] text-paper/80"
                  >
                    {String(openIndex + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={close}
                  aria-label="Tutup galeri"
                  className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-paper/25 text-paper transition-colors hover:border-lime hover:bg-lime hover:text-ink"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    className="size-6"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-20 sm:pb-6">
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Foto sebelumnya"
                  className="absolute left-2 top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-lime text-ink shadow-[4px_4px_0_0_rgba(245,245,240,0.3)] transition-transform hover:scale-105 sm:left-5 sm:size-14"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-6"
                  >
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>

                <figure
                  className="flex h-full w-full max-w-5xl touch-pan-y select-none flex-col items-center justify-center gap-3"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="relative min-h-0 w-full flex-1">
                    <Image
                      key={activePhoto.id}
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fill
                      sizes="100vw"
                      draggable={false}
                      className="animate-lightbox-photo object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.55)]"
                    />
                  </div>
                  <figcaption
                    id="lightbox-caption"
                    className="max-w-2xl px-2 text-center text-xs leading-relaxed text-paper/80 sm:text-sm"
                  >
                    <span className="block text-balance">{activePhoto.alt}</span>
                    <span className="mt-1.5 hidden text-[11px] uppercase tracking-[0.16em] text-paper/50 sm:block">
                      Pakai ← → untuk pindah · Esc untuk tutup
                    </span>
                  </figcaption>
                </figure>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Foto berikutnya"
                  className="absolute right-2 top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-lime text-ink shadow-[4px_4px_0_0_rgba(245,245,240,0.3)] transition-transform hover:scale-105 sm:right-5 sm:size-14"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-6"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
