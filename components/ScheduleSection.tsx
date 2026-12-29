import { getPublishedSchedule } from "@/lib/data/public";
import RevealGroup from "./RevealGroup";

export default async function ScheduleSection() {
  const schedule = await getPublishedSchedule();
  const hasSchedule = schedule.length > 0;

  return (
    <section
      id="jadwal"
      aria-labelledby="jadwal-title"
      className="relative scroll-mt-24 overflow-hidden bg-ink py-16 text-paper sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pattern-dots-lime pointer-events-none absolute inset-0 opacity-35"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="animate-float-slow pointer-events-none absolute -right-10 top-10 size-40 rotate-12 text-lime/15 sm:size-56 lg:right-8"
      >
        <path
          d="M50 0l10.5 36.5L100 40 68 62l11 38-29-22-29 22 11-38L0 40l39.5-3.5z"
          fill="currentColor"
        />
      </svg>

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              <span aria-hidden="true" className="size-2 rounded-full bg-lime" />
              (02) Jadwal lari
            </p>
            <h2
              id="jadwal-title"
              className="mt-4 font-display text-[clamp(3rem,8.5vw,6rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em] text-paper"
            >
              Minggu ini,
              <br />
              <span className="text-lime">lari ke mana?</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm leading-relaxed text-paper/70 sm:text-base">
              Pilih satu, atau ikut semua. Jam dalam WIB—cek grup WhatsApp sebelum
              berangkat buat info terbaru.
            </p>
          </div>
        </div>

        {hasSchedule ? (
          <RevealGroup
            as="ul"
            stagger={90}
            className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-7"
          >
            {schedule.map((session, index) => {
              const highlighted = index % 3 === 1;
              return (
                <li key={session.id} className="h-full">
                  <article
                    className={`group flex h-full flex-col rounded-[28px] p-6 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:-rotate-[0.6deg] sm:p-7 ${
                      highlighted
                        ? "bg-lime text-ink shadow-[8px_8px_0_0_var(--color-paper)] hover:shadow-[12px_12px_0_0_var(--color-paper)]"
                        : "bg-paper text-ink shadow-[8px_8px_0_0_var(--color-lime)] hover:shadow-[12px_12px_0_0_var(--color-lime)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] transition-transform duration-300 ease-out group-hover:scale-105 ${
                          highlighted
                            ? "bg-ink text-lime"
                            : "bg-lime text-ink"
                        }`}
                      >
                        {session.day}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-display text-5xl font-black italic leading-none text-ink/50 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-3"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-4xl font-black uppercase italic leading-[0.9] text-ink sm:text-[2.6rem]">
                      {session.title}
                    </h3>

                    <div className="mt-4 flex items-baseline gap-2">
                      <p className="font-display text-6xl font-black italic leading-none tracking-[-0.02em] text-ink sm:text-7xl">
                        {session.time}
                      </p>
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                        WIB
                      </span>
                    </div>

                    <dl className="mt-6 space-y-4 border-t-2 border-dashed border-ink/25 pt-5">
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                          Jarak
                        </dt>
                        <dd className="font-display text-2xl font-extrabold uppercase italic leading-none text-ink">
                          {session.distance}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                          Titik kumpul
                        </dt>
                        <dd className="mt-1.5 flex items-start gap-2 text-sm font-medium leading-snug text-ink">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mt-0.5 size-4 shrink-0"
                          >
                            <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                            <circle cx="12" cy="10" r="2.6" />
                          </svg>
                          <span>{session.meetingPoint}</span>
                        </dd>
                      </div>
                    </dl>

                    {session.mapsUrl ? (
                      <a
                        href={session.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-bold underline decoration-2 underline-offset-4 transition-colors hover:decoration-4"
                      >
                        Buka di Google Maps
                        <span aria-hidden="true">↗</span>
                        <span className="sr-only">(terbuka di tab baru)</span>
                      </a>
                    ) : null}

                    <p className="mt-auto flex items-center gap-2 pt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
                      Semua pace welcome
                    </p>
                  </article>
                </li>
              );
            })}
          </RevealGroup>
        ) : (
          <div className="mt-10 rounded-[28px] border-2 border-dashed border-lime/60 bg-paper/[0.04] px-6 py-14 text-center sm:py-20 lg:mt-12">
            <p className="font-display text-4xl font-black uppercase italic leading-none text-lime sm:text-5xl">
              Jadwal segera diumumkan
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-paper/70">
              Pantau grup WhatsApp atau Instagram kami, ya. Sampai ketemu di rute
              berikutnya!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
