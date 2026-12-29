"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Step = {
  title: string;
  description: string;
  icon: ReactNode;
};

const iconProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-6",
} as const;

const steps: Step[] = [
  {
    title: "Pilih jadwal",
    description:
      "Cek sesi minggu ini, pilih yang paling pas sama jam tidur dan mood-mu.",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M8 3v4M16 3v4M3 10h18" />
        <path d="M8 15h3M8 18h6" />
      </svg>
    ),
  },
  {
    title: "Datang dan kenalan",
    description:
      "Nggak perlu bawa teman. Bilang aja “baru”, nanti langsung diadopsi.",
    icon: (
      <svg {...iconProps}>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
        <circle cx="17" cy="9" r="2.7" />
        <path d="M17.5 14.3c2.6.4 4.3 2.5 4.3 5.2" />
      </svg>
    ),
  },
  {
    title: "Lari bareng",
    description:
      "Ikut pace yang nyaman. Mau pelan, mau jalan kaki sebentar? Sah banget.",
    icon: (
      <svg {...iconProps}>
        <path d="M3 17c0-1.7.6-2.9 1.9-3.6l3.6-1.9 2.3-4.5 2.5 1.1-.5 2.9 6 2.4c1.8.7 2.7 2 2.7 3.6v1.5H3V17Z" />
        <path d="M10.8 11.5l2.4 2.4" />
        <path d="M3 19.5h18" />
      </svg>
    ),
  },
  {
    title: "Ngopi dan upload",
    description:
      "Sesi selesai, cerita dimulai. Ngopi dulu, unggah foto, baru pulang.",
    icon: (
      <svg {...iconProps}>
        <path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Z" />
        <path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" />
        <path d="M8 3v2M12 2v3M16 3v2" />
      </svg>
    ),
  },
];

export default function StepStrip() {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(list.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );

    // Kartu disembunyikan lewat atribut data agar reveal terjadi di sisi DOM
    // tanpa render ulang; tanpa JavaScript kartu tetap terlihat normal.
    items.forEach((item) => {
      item.dataset.stepReveal = "hidden";
    });

    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        items.forEach((item, index) => {
          timers.push(
            window.setTimeout(() => {
              item.dataset.stepReveal = "visible";
            }, index * 90),
          );
        });
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(list);

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      items.forEach((item) => {
        delete item.dataset.stepReveal;
      });
    };
  }, []);

  return (
    <section
      aria-labelledby="langkah-title"
      className="relative overflow-hidden bg-paper py-16 text-ink sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pattern-grid-ink pointer-events-none absolute inset-0 opacity-70"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
              (01) Cara ikut
            </p>
            <h2
              id="langkah-title"
              className="mt-4 font-display text-[clamp(3rem,8.5vw,6rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em]"
            >
              <span className="text-highlight-lime">Gampang,</span> kok.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-base">
              Ikut lari itu ribet cuma kalau dipikirin. Kalau dijalani, cuma empat
              langkah—nggak ada formulir, nggak ada seleksi.
            </p>
          </div>
        </div>

        <ol
          ref={listRef}
          className="mt-10 grid gap-px overflow-hidden rounded-[28px] border-2 border-ink bg-ink sm:grid-cols-2 lg:mt-12 lg:grid-cols-4"
        >
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="group flex flex-col bg-paper transition-colors duration-300 hover:bg-lime"
            >
              <div
                className="step-reveal flex h-full flex-col p-6 sm:p-7 lg:min-h-[300px]"
                style={{ transitionDelay: `${index * 90}ms` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    aria-hidden="true"
                    className="font-display text-6xl font-black italic leading-none tracking-[-0.02em] text-ink transition-transform duration-300 group-hover:-translate-y-1 sm:text-7xl"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-lime text-ink transition-[transform,background-color] duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-paper">
                    {step.icon}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-3xl font-extrabold uppercase italic leading-[0.92] text-ink sm:text-[2.1rem]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
                <span aria-hidden="true" className="mt-auto block pt-6">
                  <span className="block h-1 w-10 origin-left rounded-full bg-ink transition-transform duration-300 ease-out group-hover:scale-x-[2.4]" />
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
