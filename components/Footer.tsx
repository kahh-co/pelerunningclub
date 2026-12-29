import Link from "next/link";
import { site } from "@/content/site";
import LogoSlot from "./LogoSlot";

const footerLinks = [
  { href: "/#home", label: "Homepage" },
  { href: "/#jadwal", label: "Jadwal Lari" },
  { href: "/#galeri", label: "Galeri" },
  { href: "/#dokumentasi", label: "Dokumentasi" },
  { href: "/#gabung", label: "Gabung Yuk!" },
];

const socials = [
  { href: site.whatsappUrl, label: "WhatsApp" },
  { href: site.stravaUrl, label: "Strava" },
  ...(site.instagramUrl
    ? [{ href: site.instagramUrl, label: "Instagram" }]
    : []),
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-paper/10 bg-ink text-paper">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-3">
              <LogoSlot />
              <span
                aria-hidden="true"
                className="font-display text-[2rem] font-black uppercase italic leading-none tracking-[-0.01em] text-paper"
              >
                Pelerun<span className="text-lime">Club</span>
              </span>
            </div>
            <p className="mt-6 max-w-md font-display text-4xl font-black uppercase italic leading-[0.88] text-paper sm:text-5xl">
              Lari dulu,
              <br />
              <span className="text-lime">gaya belakangan.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/70">
              {site.description}
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Navigasi
            </h2>
            <ul className="mt-3 flex flex-col">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-paper/75 transition-colors hover:text-lime"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Ikut &amp; pantau
            </h2>
            <ul className="mt-3 flex flex-col">
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-paper/75 transition-colors hover:text-lime"
                  >
                    {social.label}
                    <span aria-hidden="true" className="text-xs">
                      ↗
                    </span>
                    <span className="sr-only">(terbuka di tab baru)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs font-medium leading-relaxed text-paper/50">
              Just run bro! No pace, no problem.
            </p>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Kontak &amp; privasi
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/70">
              Foto anggota tampil dengan izin. Ada fotomu yang mau diturunkan?
              Kabari kami—langsung kami hapus tanpa drama.
            </p>
            <a
              href={`mailto:${site.contactEmail}`}
              className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-paper underline decoration-lime decoration-2 underline-offset-4 transition-colors hover:text-lime"
            >
              {site.contactEmail}
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper/10 pt-6 text-xs text-paper/60 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {year} Pelerun Club. Dibuat sambil ngopi.</p>
          <Link
            href="/#home"
            className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-paper/75 transition-colors hover:text-lime sm:self-auto"
          >
            Balik ke atas
            <span aria-hidden="true">↑</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
