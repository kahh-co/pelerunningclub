import Link from "next/link";
import HeroBackground from "./HeroBackground";

const marqueeItems = [
  "Lari dulu, gaya belakangan.",
  "Just run bro!",
  "No pace, no problem.",
  "Udah, gabung aja.",
];

export default function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-72px)] scroll-mt-[72px] flex-col overflow-hidden bg-ink text-paper"
    >
      <HeroBackground />

      <div className="relative mx-auto flex w-full max-w-[1280px] flex-1 items-center px-5 py-14 sm:px-8 sm:py-16 lg:py-24">
        <div className="max-w-[680px] lg:max-w-[780px]">
          <h1
            id="hero-title"
            className="font-display text-[clamp(3.3rem,15vw,5rem)] font-black uppercase italic leading-[0.84] tracking-[-0.02em] text-paper sm:text-[clamp(4rem,13.5vw,7rem)] sm:leading-[0.82] lg:text-[clamp(5.25rem,8vw,8rem)]"
          >
            <span
              className="animate-hero-reveal block"
              style={{ animationDelay: "60ms" }}
            >
              Lari Dulu,
            </span>
            <span
              className="animate-hero-reveal block text-lime"
              style={{ animationDelay: "160ms" }}
            >
              Gaya
            </span>
            <span
              className="animate-hero-reveal block"
              style={{ animationDelay: "260ms" }}
            >
              Belakangan.
            </span>
          </h1>

          <p
            className="animate-hero-reveal mt-6 max-w-xl text-base leading-relaxed text-paper/90 sm:mt-7 sm:text-lg"
            style={{ animationDelay: "380ms" }}
          >
            Komunitas lari santai buat semua pace. Nggak perlu cepat, nggak perlu
            jago—yang penting{" "}
            <strong className="font-bold text-paper">
              datang, lari bareng, lalu ngopi.
            </strong>
          </p>

          <div
            className="animate-hero-reveal mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "480ms" }}
          >
            <Link
              href="/#gabung"
              className="group relative isolate inline-flex min-h-13 items-center justify-center gap-2 overflow-hidden rounded-full bg-lime px-6 py-3 font-display text-2xl font-extrabold uppercase italic leading-none text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-[0_12px_30px_rgba(215,255,0,0.22)] active:translate-y-0 active:scale-[0.97] sm:px-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              Gabung Yuk!
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              >
                <path d="M7 17L17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </Link>
            <Link
              href="/#jadwal"
              className="group inline-flex min-h-13 items-center justify-center gap-2 rounded-full border-2 border-paper/40 bg-ink/40 px-6 py-3 font-display text-2xl font-extrabold uppercase italic leading-none text-paper backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-lime hover:bg-lime hover:text-ink active:translate-y-0 active:scale-[0.97] sm:px-7"
            >
              Lihat Jadwal
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5 transition-transform duration-200 group-hover:translate-y-0.5"
              >
                <path d="M12 5v14" />
                <path d="M6 13l6 6 6-6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Ticker tagline */}
      <div className="group relative overflow-hidden border-y-2 border-ink bg-lime py-3 text-ink">
        <p className="sr-only">
          Lari dulu, gaya belakangan. Just run bro! No pace, no problem. Udah,
          gabung aja.
        </p>
        <div
          aria-hidden="true"
          className="animate-marquee flex w-max group-hover:[animation-play-state:paused]"
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {marqueeItems.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center gap-6 pr-6 font-display text-2xl font-black uppercase italic leading-none tracking-[-0.01em] sm:text-3xl"
                >
                  {item}
                  <svg viewBox="0 0 24 24" className="size-5 shrink-0">
                    <path
                      d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
