"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteDocumentationAction } from "@/lib/actions/documentation";

export default function DeleteDocumentationButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Hapus dokumentasi "${title}" beserta sampul, seluruh foto, dan videonya? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBusy(true);
    setError(null);
    const result = await deleteDocumentationAction(id);
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    router.push("/moderator/dokumentasi");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="btn btn-danger min-h-12"
      >
        {busy ? "Menghapus..." : "Hapus dokumentasi"}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium leading-relaxed text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
