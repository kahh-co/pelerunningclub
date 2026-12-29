"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

type RevealOptions = {
  /** Jeda antar item (ms) saat muncul berurutan. */
  stagger?: number;
  threshold?: number;
  rootMargin?: string;
};

const MAX_STAGGER_STEPS = 6;

/**
 * Menampilkan anak-anak container dengan animasi reveal berurutan saat
 * container masuk viewport. Atribut data dipasang di sisi klien setelah mount
 * (seperti StepStrip), jadi tanpa JavaScript atau saat prefers-reduced-motion
 * konten tetap terlihat normal.
 */
export function useRevealChildren<T extends HTMLElement>(
  containerRef: RefObject<T | null>,
  {
    stagger = 80,
    threshold = 0.12,
    rootMargin = "0px 0px -8% 0px",
  }: RevealOptions = {},
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(container.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    if (items.length === 0) return;

    items.forEach((item) => {
      item.dataset.reveal = "hidden";
    });

    let revealed = false;
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (revealed || !entries.some((entry) => entry.isIntersecting)) return;
        revealed = true;
        items.forEach((item, index) => {
          timers.push(
            window.setTimeout(
              () => {
                item.dataset.reveal = "visible";
              },
              Math.min(index, MAX_STAGGER_STEPS) * stagger,
            ),
          );
        });
        observer.disconnect();
      },
      { threshold, rootMargin },
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      items.forEach((item) => {
        delete item.dataset.reveal;
      });
    };
  }, [containerRef, stagger, threshold, rootMargin]);
}

type RevealGroupProps = RevealOptions & {
  as?: "div" | "ul" | "ol";
  className?: string;
  children: ReactNode;
};

export default function RevealGroup({
  as: Tag = "div",
  className,
  children,
  stagger = 80,
  threshold = 0.12,
  rootMargin,
}: RevealGroupProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  useRevealChildren(ref, { stagger, threshold, rootMargin });

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
