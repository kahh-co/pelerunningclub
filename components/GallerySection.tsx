import { getPublishedGallery } from "@/lib/data/public";
import Lightbox from "./Lightbox";

export default async function GallerySection() {
  const photos = await getPublishedGallery();

  return (
    <section
      id="galeri"
      aria-labelledby="galeri-title"
      className="relative scroll-mt-24 overflow-hidden bg-paper py-16 text-ink sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pattern-grid-ink pointer-events-none absolute inset-0 opacity-60"
      />
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
              (03) Galeri
            </p>
            <h2
              id="galeri-title"
              className="mt-4 font-display text-[clamp(3rem,8.5vw,6rem)] font-black uppercase italic leading-[0.85] tracking-[-0.015em]"
            >
              Bukti kita{" "}
              <span className="text-highlight-lime">beneran</span> lari.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-base">
              Nggak ada filter, nggak ada pace. Cuma keringat, tawa, dan momen yang
              kebetulan kefoto. Klik fotonya buat lihat lebih gede.
            </p>
            {photos.length > 0 ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-paper px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />
                {photos.length} foto
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-10 lg:mt-12">
          {photos.length > 0 ? (
            <Lightbox photos={photos} />
          ) : (
            <div className="rounded-[28px] border-2 border-dashed border-ink/25 bg-paper/60 px-6 py-14 text-center sm:py-20">
              <p className="font-display text-4xl font-black uppercase italic leading-none text-ink sm:text-5xl">
                Foto segera hadir.
              </p>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
                Momen lari bareng lagi dikumpulin. Cek lagi nanti, ya!
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
