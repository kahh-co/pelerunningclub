import { site } from "@/content/site";
import RevealGroup from "./RevealGroup";

const perks = ["Gratis", "Tanpa akun", "Semua pace"];

export default function JoinSection() {
  return (
    <section
      id="gabung"
      aria-labelledby="gabung-title"
      className="relative scroll-mt-24 overflow-hidden bg-lime py-16 text-ink sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pattern-dots-ink pointer-events-none absolute inset-0 opacity-60"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="animate-float-slow pointer-events-none absolute -right-16 -top-10 size-64 rotate-12 text-ink/10 sm:size-80"
      >
        <path
          d="M50 0l10.5 36.5L100 40 68 62l11 38-29-22-29 22 11-38L0 40l39.5-3.5z"
          fill="currentColor"
        />
      </svg>

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-ink/75">
              <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
              (05) Gabung yuk!
            </p>
            <h2
              id="gabung-title"
              className="mt-4 font-display text-[clamp(3.75rem,11.5vw,8.5rem)] font-black uppercase italic leading-[0.82] tracking-[-0.025em] text-ink"
            >
              Udah,
              <br />
              <span className="mt-1 inline-block -rotate-1 rounded-2xl bg-paper px-3 pb-0.5 text-ink shadow-[6px_6px_0_0_var(--color-ink)] transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-[1.02] sm:px-5">
                gabung aja.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-base font-medium leading-relaxed text-ink/80 sm:text-lg">
              Nggak perlu daftar, nggak perlu bayar, nggak perlu jago lari.
              Tinggal pilih pintu masukmu—langsung gas tanpa akun.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {perks.map((perk) => (
                <li
                  key={perk}
                  className="rounded-full border-2 border-ink/30 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5"
                >
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <RevealGroup
          stagger={140}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:gap-7"
        >
          {/* WhatsApp */}
          <a
            href={site.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-ink bg-ink p-6 text-paper shadow-[8px_8px_0_0_var(--color-paper)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[12px_12px_0_0_var(--color-paper)] sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-lime text-ink transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-7"
                >
                  <path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.6-4A8 8 0 1 1 20 11.5Z" />
                  <path d="M8.5 10.5h7M8.5 13.5h4.5" />
                </svg>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex size-11 items-center justify-center rounded-full border-2 border-paper/25 text-lime transition-transform duration-200 group-hover:rotate-45"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d="M7 17L17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime">
                Pintu pertama
              </p>
              <h3 className="mt-2 font-display text-4xl font-black uppercase italic leading-none sm:text-5xl">
                Grup WhatsApp
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/70">
                Info jadwal, janjian titik kumpul, dan obrolan nggak penting
                lainnya. Ini grup paling ramai.
              </p>
              <span className="mt-6 inline-flex min-h-11 items-center gap-2 font-display text-2xl font-extrabold uppercase italic leading-none text-lime">
                Chat grupnya
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
              <span className="sr-only"> (terbuka di tab baru)</span>
            </div>
          </a>

          {/* Strava */}
          <a
            href={site.stravaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-ink bg-paper p-6 text-ink shadow-[8px_8px_0_0_var(--color-ink)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[12px_12px_0_0_var(--color-ink)] sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink/[0.06] to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-ink text-lime transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-7"
                >
                  <path d="M3 12h3.5l2.5-6 4 12 2.5-6H21" />
                </svg>
              </span>
              <span
                aria-hidden="true"
                className="inline-flex size-11 items-center justify-center rounded-full border-2 border-ink/25 text-ink transition-transform duration-200 group-hover:rotate-45"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d="M7 17L17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                Pintu kedua
              </p>
              <h3 className="mt-2 font-display text-4xl font-black uppercase italic leading-none sm:text-5xl">
                Klub Strava
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                Pantau sesi, kasih kudos, atau sekadar biar profil kelihatan
                aktif. Semua pace ada di sini.
              </p>
              <span className="mt-6 inline-flex min-h-11 items-center gap-2 font-display text-2xl font-extrabold uppercase italic leading-none text-ink">
                Buka klubnya
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
              <span className="sr-only"> (terbuka di tab baru)</span>
            </div>
          </a>
        </RevealGroup>

        <p className="mt-7 max-w-xl text-sm font-medium leading-relaxed text-ink/80">
          Belum kebayang larinya? Datang aja dulu buat ngopi—biasanya malah
          ikut lari.
        </p>
      </div>
    </section>
  );
}
