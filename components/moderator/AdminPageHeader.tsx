import Link from "next/link";
import type { ReactNode } from "react";

type AdminPageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  backHref?: string;
  backLabel?: string;
};

export default function AdminPageHeader({
  eyebrow = "Panel Moderator",
  title,
  description,
  actions,
  backHref,
  backLabel = "Kembali",
}: AdminPageHeaderProps) {
  return (
    <div className="mb-6 sm:mb-8">
      {backHref ? (
        <Link
          href={backHref}
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full text-sm font-bold text-muted transition-colors hover:text-ink"
        >
          <span aria-hidden="true">←</span>
          {backLabel}
        </Link>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
            {eyebrow}
          </p>
          <h1 className="mt-2 text-balance font-display text-[clamp(2.4rem,6vw,3.8rem)] font-black uppercase italic leading-[0.88] tracking-[-0.01em]">
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}
