import Image from "next/image";
import Link from "next/link";
import { getPublishedDocumentationSummaries } from "@/lib/data/public";
import { formatDocumentationDate } from "@/lib/format";
import DocTypeBadge from "./DocTypeBadge";
import RevealGroup from "./RevealGroup";

export default async function DocsSection() {
  const items = await getPublishedDocumentationSummaries();

  return (
    <section
      id="dokumentasi"
      aria-labelledby="dokumentasi-title"
      className="relative scroll-mt-24 overflow-hidden bg-ink py-16 text-paper sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pattern-dots-lime pointer-events-none absolute inset-0 opacity-35"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-lime">
              <span aria-hidden="true" className="size-2 rounded-full bg-lime" />
              (04) Dokumentasi
            </p>
            <h2
              id="dokumentasi-title"
              className="mt-4 font-display text-[clamp(3rem,8.5vw,6rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em] text-paper"
            >
              Cerita yang
              <br />
              <span className="text-lime">udah kejadian.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm leading-relaxed text-paper/70 sm:text-base">
              Dari video recap sampai album foto setelah lari. Semua ada di
              sini—biar yang ketinggalan nggak menyesal.
            </p>
          </div>
        </div>

        {items.length > 0 ? (
          <RevealGroup
            as="ul"
            stagger={90}
            className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-7"
          >
            {items.map((item) => (
              <li key={item.slug} className="h-full">
                <article className="group h-full">
                  <Link
                    href={`/dokumentasi/${item.slug}`}
                    className="flex h-full flex-col overflow-hidden rounded-[26px] border-2 border-paper/10 bg-paper/[0.04] transition-[transform,border-color,background-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:border-lime hover:bg-paper/[0.07] hover:shadow-[10px_10px_0_0_var(--color-lime)]"
                  >
                    <div className="relative aspect-[3/2] overflow-hidden bg-ink">
                      <Image
                        src={item.cover}
                        alt={`Sampul dokumentasi ${item.title}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 92vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                      <div className="absolute left-4 top-4">
                        <DocTypeBadge type={item.type} />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-lime">
                        <time dateTime={item.date}>
                          {formatDocumentationDate(item.date)}
                        </time>
                      </p>
                      <h3 className="mt-3 font-display text-3xl font-black uppercase italic leading-[0.94] text-paper sm:text-[2rem]">
                        {item.title}
                      </h3>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-paper/70">
                        {item.summary}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 pt-1 font-display text-xl font-extrabold uppercase italic leading-none text-lime">
                        Lihat dokumentasi
                        <span
                          aria-hidden="true"
                          className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </span>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </RevealGroup>
        ) : (
          <p className="mt-10 rounded-[28px] border-2 border-dashed border-lime/50 px-6 py-12 text-center text-paper/70">
            Dokumentasi kegiatan segera hadir.
          </p>
        )}
      </div>
    </section>
  );
}
