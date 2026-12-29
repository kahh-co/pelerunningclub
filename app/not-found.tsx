import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-lime focus:px-5 focus:py-2.5 focus:font-display focus:text-xl focus:font-extrabold focus:uppercase focus:text-ink"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <main id="konten" tabIndex={-1} className="outline-none">
        <section className="relative overflow-hidden bg-ink text-paper">
          <div
            aria-hidden="true"
            className="pattern-dots-lime pointer-events-none absolute inset-0 opacity-45"
          />
          <div className="relative mx-auto flex min-h-[70vh] max-w-[1280px] flex-col justify-center px-5 py-16 sm:px-8 sm:py-24">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              <span aria-hidden="true" className="size-2 rounded-full bg-lime" />
              (404) Nyasar dikit
            </p>
            <p
              aria-hidden="true"
              className="mt-4 font-display text-[clamp(6.5rem,27vw,13rem)] font-black italic uppercase leading-[0.78] tracking-[-0.03em] text-lime"
            >
              404
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,7vw,5rem)] font-black uppercase italic leading-[0.88] text-paper">
              Lari ke mana, bro?
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-paper/75">
              Halaman yang kamu cari nggak ada di rute kita. Mungkin udah
              dipindah, atau emang nggak pernah ada.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex min-h-13 items-center justify-center rounded-full bg-lime px-6 py-3 font-display text-xl font-extrabold uppercase italic leading-none text-ink transition-colors hover:bg-paper"
              >
                Balik ke Homepage
              </Link>
              <Link
                href="/#jadwal"
                className="inline-flex min-h-13 items-center justify-center rounded-full border-2 border-paper/30 px-6 py-3 font-display text-xl font-extrabold uppercase italic leading-none text-paper transition-colors hover:border-lime hover:bg-lime hover:text-ink"
              >
                Lihat Jadwal
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
