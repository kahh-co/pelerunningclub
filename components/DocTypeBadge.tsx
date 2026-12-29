import { documentationTypeLabel } from "@/lib/format";
import type { DocumentationType } from "@/lib/types";

type DocTypeBadgeProps = {
  type: DocumentationType;
  className?: string;
};

const badgeStyles: Record<DocumentationType, string> = {
  video: "bg-lime text-ink",
  album: "bg-paper text-ink",
  event: "bg-ink/85 text-lime ring-1 ring-lime/70 backdrop-blur-sm",
};

function TypeIcon({ type }: { type: DocumentationType }) {
  if (type === "video") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5">
        <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
      </svg>
    );
  }
  if (type === "album") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <circle cx="8.5" cy="10" r="1.4" />
        <path d="M4 17l5-4 3.5 3 3-2.5L20 17" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5">
      <path
        d="M12 3l2.4 5.1 5.6.7-4.1 3.9 1 5.6L12 15.7 7.1 18.3l1-5.6L4 8.8l5.6-.7L12 3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function DocTypeBadge({ type, className = "" }: DocTypeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.16em] ${badgeStyles[type]} ${className}`}
    >
      <TypeIcon type={type} />
      {documentationTypeLabel[type]}
    </span>
  );
}
