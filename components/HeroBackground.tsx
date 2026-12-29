"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Latar hero full-bleed: foto Landing dengan zoom pelan, overlay gelap, dan
 * parallax halus mengikuti pointer (hanya di perangkat bertetikus presisi).
 */
export default function HeroBackground() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const section = layer.parentElement;
    if (!section) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const handleMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      x = Math.max(-1, Math.min(1, px)) * -18;
      y = Math.max(-1, Math.min(1, py)) * -10;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const handleLeave = () => {
      x = 0;
      y = 0;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    section.addEventListener("pointermove", handleMove);
    section.addEventListener("pointerleave", handleLeave);

    return () => {
      section.removeEventListener("pointermove", handleMove);
      section.removeEventListener("pointerleave", handleLeave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 transition-transform duration-700 ease-out will-change-transform"
      >
        <Image
          src="/images/landing.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          className="animate-hero-zoom object-cover object-[62%_28%] sm:object-[center_30%]"
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/70 md:bg-ink/35" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/15 md:from-ink md:via-ink/70 md:to-ink/10"
      />
      <div
        aria-hidden="true"
        className="pattern-dots-lime pointer-events-none absolute inset-0 -z-10 opacity-40"
      />
    </>
  );
}
