import Image from "next/image";
import { site } from "@/content/site";

type LogoSlotProps = {
  /** Path logo dari folder public. Kosong = tampilkan kotak "LOGO". */
  src?: string;
  className?: string;
};

/**
 * Tempat logo Pelerun Club (FR-10).
 * Selama `site.logoSrc` belum diisi, komponen menampilkan kotak "LOGO"
 * agar slot tetap terlihat rapi di header dan footer.
 */
export default function LogoSlot({ src = site.logoSrc, className = "" }: LogoSlotProps) {
  if (src) {
    return (
      <span className={`relative inline-flex h-11 w-11 shrink-0 sm:w-12 ${className}`}>
        <Image
          src={src}
          alt={`Logo ${site.name}`}
          fill
          sizes="96px"
          className="object-contain object-left"
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={`Slot logo ${site.name} masih kosong`}
      className={`inline-flex h-11 min-w-[78px] shrink-0 select-none items-center justify-center rounded-xl border-2 border-dashed border-lime px-2.5 font-display text-lg font-extrabold uppercase leading-none tracking-[0.16em] text-lime ${className}`}
    >
      LOGO
    </span>
  );
}
