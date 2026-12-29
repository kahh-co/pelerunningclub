"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ImageUploadForm from "./ImageUploadForm";
import {
  createGalleryItemAction,
  deleteGalleryItemAction,
  moveGalleryItemAction,
  updateGalleryItemAction,
} from "@/lib/actions/gallery";
import type { GalleryItem } from "@/lib/types";

const iconButtonClass =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/15 bg-white text-base font-bold leading-none text-ink transition-colors hover:border-ink hover:bg-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:bg-white";

export default function GalleryManager({ items }: { items: GalleryItem[] }) {
  return (
    <div className="space-y-8 sm:space-y-10">
      <section aria-labelledby="tambah-foto-galeri" className="admin-card">
        <h2
          id="tambah-foto-galeri"
          className="font-display text-3xl font-black uppercase italic leading-none sm:text-4xl"
        >
          Tambah foto ke galeri
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Foto yang diupload langsung tayang di bagian Galeri homepage. Kamu bisa
          memilih beberapa foto sekaligus, lalu atur urutan dan deskripsinya di
          daftar bawah.
        </p>
        <div className="mt-5">
          <ImageUploadForm
            folder="gallery"
            addLabel="Pilih foto galeri"
            uploadLabel="Upload ke galeri"
            onUpload={async (upload, alt) => {
              const result = await createGalleryItemAction({ upload, alt });
              return result.ok
                ? { ok: true }
                : { ok: false, error: result.error };
            }}
          />
        </div>
      </section>

      <section aria-labelledby="daftar-foto-galeri">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="daftar-foto-galeri"
              className="font-display text-3xl font-black uppercase italic leading-none sm:text-4xl"
            >
              Foto di galeri
            </h2>
            <p className="mt-2 text-sm text-muted">
              {items.length > 0
                ? `${items.length} foto · urutan paling atas tampil lebih dulu di homepage`
                : "Belum ada foto di galeri."}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-5 rounded-[24px] border-2 border-dashed border-ink/25 bg-white/60 px-6 py-12 text-center">
            <p className="font-display text-3xl font-black uppercase italic leading-none">
              Galeri masih kosong.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Upload foto pertama lewat formulir di atas. Bagian Galeri di
              homepage akan otomatis terisi.
            </p>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item, index) => (
              <li key={item.id}>
                <GalleryItemCard
                  item={item}
                  index={index}
                  total={items.length}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function GalleryItemCard({
  item,
  index,
  total,
}: {
  item: GalleryItem;
  index: number;
  total: number;
}) {
  const router = useRouter();
  const [alt, setAlt] = useState(item.alt);
  const [published, setPublished] = useState(item.isPublished);
  const [busy, setBusy] = useState<"save" | "move" | "delete" | null>(null);
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const dirty = alt.trim() !== item.alt || published !== item.isPublished;
  const inputId = `galeri-alt-${item.id}`;
  const locked = busy !== null;

  async function handleSave() {
    const trimmed = alt.trim();
    if (trimmed.length < 3) {
      setMessage({
        kind: "error",
        text: "Deskripsi foto minimal 3 karakter.",
      });
      return;
    }

    setBusy("save");
    setMessage(null);
    const result = await updateGalleryItemAction({
      id: item.id,
      alt: trimmed,
      isPublished: published,
    });
    setBusy(null);

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }

    setAlt(trimmed);
    setMessage({
      kind: "success",
      text: published
        ? "Perubahan tersimpan dan tayang di situs."
        : "Perubahan tersimpan. Foto disembunyikan dari situs.",
    });
    router.refresh();
  }

  async function handleMove(direction: "up" | "down") {
    setBusy("move");
    setMessage(null);
    const result = await moveGalleryItemAction({ id: item.id, direction });
    setBusy(null);

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    const ok = window.confirm(
      "Hapus foto ini dari galeri? Foto dan filenya akan dihapus permanen.",
    );
    if (!ok) return;

    setBusy("delete");
    setMessage(null);
    const result = await deleteGalleryItemAction(item.id);
    setBusy(null);

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    router.refresh();
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink/10 bg-white">
      <div className="relative aspect-[4/3] w-full bg-ink/5">
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes="(min-width: 1280px) 360px, (min-width: 768px) 45vw, 92vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-lime">
          #{String(index + 1).padStart(2, "0")}
        </span>
        <span
          className={`admin-badge absolute right-3 top-3 ${
            item.isPublished ? "admin-badge-published" : "admin-badge-draft"
          }`}
        >
          {item.isPublished ? "Tayang" : "Draf"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <label htmlFor={inputId} className="field-label">
            Deskripsi foto (alt)
          </label>
          <textarea
            id={inputId}
            value={alt}
            onChange={(event) => {
              setAlt(event.target.value);
              setMessage(null);
            }}
            rows={2}
            maxLength={220}
            disabled={locked}
            className="field resize-y"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => {
              setPublished(event.target.checked);
              setMessage(null);
            }}
            disabled={locked}
            className="size-5 shrink-0 accent-[#0d0d0d]"
          />
          Tampilkan di situs publik
        </label>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/10 pt-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={locked}
            className="btn btn-primary btn-sm"
          >
            {busy === "save" ? "Menyimpan..." : "Simpan"}
          </button>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleMove("up")}
              disabled={locked || index === 0}
              aria-label={`Naikkan urutan foto ${index + 1}`}
              title="Naikkan urutan"
              className={iconButtonClass}
            >
              <span aria-hidden="true">↑</span>
            </button>
            <button
              type="button"
              onClick={() => handleMove("down")}
              disabled={locked || index === total - 1}
              aria-label={`Turunkan urutan foto ${index + 1}`}
              title="Turunkan urutan"
              className={iconButtonClass}
            >
              <span aria-hidden="true">↓</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={locked}
              className="btn btn-danger btn-sm ml-1"
            >
              {busy === "delete" ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>

        {dirty && !message ? (
          <p className="text-xs font-medium text-muted">
            Ada perubahan yang belum disimpan.
          </p>
        ) : null}

        {message ? (
          <p
            role={message.kind === "error" ? "alert" : "status"}
            className={`rounded-lg px-3 py-2 text-xs font-medium leading-relaxed ${
              message.kind === "error"
                ? "bg-red-50 text-red-800"
                : "bg-lime/50 text-ink"
            }`}
          >
            {message.text}
          </p>
        ) : null}
      </div>
    </article>
  );
}
