import Link from "next/link";
import LogoSlot from "./LogoSlot";
import MobileMenu, { type NavLink } from "./MobileMenu";
import NavLinks from "./NavLinks";

export const navLinks: NavLink[] = [
  { href: "/#home", label: "Homepage" },
  { href: "/#jadwal", label: "Jadwal Lari" },
  { href: "/#galeri", label: "Galeri" },
  { href: "/#dokumentasi", label: "Dokumentasi" },
];

const joinHref = "/#gabung";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 h-[72px] border-b border-paper/15 bg-ink/75 text-paper shadow-[inset_0_1px_0_rgba(245,245,240,0.12),0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-ink/65">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/#home"
          className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="inline-flex transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105"
          >
            <LogoSlot />
          </span>
          <span className="font-display text-[1.7rem] font-black uppercase italic leading-none tracking-[-0.01em] text-paper transition-colors duration-200 group-hover:text-lime sm:text-[2rem]">
            Pelerun<span className="text-lime">Club</span>
          </span>
          <span className="sr-only">— kembali ke bagian atas halaman</span>
        </Link>

        <NavLinks links={navLinks} />

        <div className="flex items-center gap-2">
          <Link
            href={joinHref}
            className="group hidden min-h-11 items-center gap-2 rounded-full bg-lime px-5 py-2.5 font-display text-xl font-extrabold uppercase leading-none text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-[0_8px_20px_rgba(215,255,0,0.2)] active:translate-y-0 active:scale-95 lg:inline-flex"
          >
            Gabung Yuk!
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              <path d="M7 17L17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>
          <MobileMenu links={navLinks} joinHref={joinHref} />
        </div>
      </div>
    </header>
  );
}
