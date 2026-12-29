"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { NavLink } from "./MobileMenu";

/**
 * Navigasi desktop dengan penanda section aktif (scroll spy) dan garis bawah
 * lime yang bergeser saat hover/aktif.
 */
export default function NavLinks({ links }: { links: NavLink[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = links
      .map((link) => {
        const id = link.href.split("#")[1];
        return id ? document.getElementById(id) : null;
      })
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

    let frame = 0;

    function update() {
      frame = 0;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 140) {
          current = section.id;
        }
      }
      setActiveId(current);
    }

    function schedule() {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [links]);

  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
      {links.map((link) => {
        const id = link.href.split("#")[1];
        const isActive = id === activeId;

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "location" : undefined}
            className={`group relative inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200 xl:px-4 ${
              isActive ? "text-lime" : "text-paper/85 hover:text-lime"
            }`}
          >
            {link.label}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-3.5 bottom-2 h-0.5 origin-left rounded-full bg-lime transition-transform duration-300 ease-out xl:inset-x-4 ${
                isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
