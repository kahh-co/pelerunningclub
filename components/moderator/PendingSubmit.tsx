"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type PendingSubmitProps = {
  children: ReactNode;
  pendingText?: string;
  className?: string;
};

/** Tombol submit yang otomatis nonaktif selama form Server Action diproses. */
export default function PendingSubmit({
  children,
  pendingText = "Memproses...",
  className = "btn btn-primary",
}: PendingSubmitProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}
