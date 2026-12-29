"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PendingSubmit from "./PendingSubmit";
import {
  checkedValue,
  textValue,
  useAttemptedFormAction,
} from "./useAttemptedFormAction";
import {
  createScheduleAction,
  deleteScheduleAction,
  moveScheduleAction,
  updateScheduleAction,
} from "@/lib/actions/schedule";
import type { ScheduleItem } from "@/lib/types";

const DAY_SUGGESTIONS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

const iconButtonClass =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/15 bg-white text-base font-bold leading-none text-ink transition-colors hover:border-ink hover:bg-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:bg-white";

type ScheduleFormValues = {
  day: string;
  title: string;
  time: string;
  distance: string;
  meetingPoint: string;
  mapsUrl: string;
  isPublished: boolean;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-700">
      {message}
    </p>
  );
}

function inputClass(hasError: boolean): string {
  return hasError ? "field border-red-700" : "field";
}

function ScheduleFields({
  idPrefix,
  values,
  errors,
}: {
  idPrefix: string;
  values: ScheduleFormValues;
  errors: Record<string, string>;
}) {
  const datalistId = `${idPrefix}-hari-list`;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${idPrefix}-day`} className="field-label">
          Hari
        </label>
        <input
          id={`${idPrefix}-day`}
          name="day"
          type="text"
          list={datalistId}
          defaultValue={values.day}
          maxLength={24}
          placeholder="Contoh: Selasa"
          className={inputClass(Boolean(errors.day))}
          aria-invalid={Boolean(errors.day)}
          aria-describedby={errors.day ? `${idPrefix}-day-error` : undefined}
          autoComplete="off"
          required
        />
        <datalist id={datalistId}>
          {DAY_SUGGESTIONS.map((day) => (
            <option key={day} value={day} />
          ))}
        </datalist>
        <FieldError id={`${idPrefix}-day-error`} message={errors.day} />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-time`} className="field-label">
          Jam mulai (WIB)
        </label>
        <input
          id={`${idPrefix}-time`}
          name="time"
          type="time"
          defaultValue={values.time}
          className={inputClass(Boolean(errors.time))}
          aria-invalid={Boolean(errors.time)}
          aria-describedby={errors.time ? `${idPrefix}-time-error` : undefined}
          required
        />
        <FieldError id={`${idPrefix}-time-error`} message={errors.time} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-title`} className="field-label">
          Nama sesi
        </label>
        <input
          id={`${idPrefix}-title`}
          name="title"
          type="text"
          defaultValue={values.title}
          maxLength={80}
          placeholder="Contoh: Selasa Santuy"
          className={inputClass(Boolean(errors.title))}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${idPrefix}-title-error` : undefined}
          required
        />
        <FieldError id={`${idPrefix}-title-error`} message={errors.title} />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-distance`} className="field-label">
          Jarak
        </label>
        <input
          id={`${idPrefix}-distance`}
          name="distance"
          type="text"
          defaultValue={values.distance}
          maxLength={30}
          placeholder="Contoh: 4–5 KM"
          className={inputClass(Boolean(errors.distance))}
          aria-invalid={Boolean(errors.distance)}
          aria-describedby={errors.distance ? `${idPrefix}-distance-error` : undefined}
          required
        />
        <FieldError
          id={`${idPrefix}-distance-error`}
          message={errors.distance}
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-meetingPoint`} className="field-label">
          Titik kumpul
        </label>
        <input
          id={`${idPrefix}-meetingPoint`}
          name="meetingPoint"
          type="text"
          defaultValue={values.meetingPoint}
          maxLength={160}
          placeholder="Contoh: Danau Sunter"
          className={inputClass(Boolean(errors.meetingPoint))}
          aria-invalid={Boolean(errors.meetingPoint)}
          aria-describedby={
            errors.meetingPoint ? `${idPrefix}-meetingPoint-error` : undefined
          }
          required
        />
        <FieldError
          id={`${idPrefix}-meetingPoint-error`}
          message={errors.meetingPoint}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-mapsUrl`} className="field-label">
          Link Google Maps{" "}
          <span className="font-normal normal-case tracking-normal">(opsional)</span>
        </label>
        <input
          id={`${idPrefix}-mapsUrl`}
          name="mapsUrl"
          type="url"
          inputMode="url"
          defaultValue={values.mapsUrl}
          placeholder="https://maps.app.goo.gl/..."
          className={inputClass(Boolean(errors.mapsUrl))}
          aria-invalid={Boolean(errors.mapsUrl)}
          aria-describedby={errors.mapsUrl ? `${idPrefix}-mapsUrl-error` : undefined}
        />
        <FieldError id={`${idPrefix}-mapsUrl-error`} message={errors.mapsUrl} />
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-ink sm:col-span-2">
        <input
          type="checkbox"
          name="isPublished"
          defaultChecked={values.isPublished}
          className="size-5 shrink-0 accent-[#0d0d0d]"
        />
        Tampilkan di situs publik
      </label>
    </div>
  );
}

export default function ScheduleManager({ items }: { items: ScheduleItem[] }) {
  return (
    <div className="space-y-8 sm:space-y-10">
      <section aria-labelledby="daftar-jadwal-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="daftar-jadwal-title"
              className="font-display text-3xl font-black uppercase italic leading-none sm:text-4xl"
            >
              Jadwal tersimpan
            </h2>
            <p className="mt-2 text-sm text-muted">
              {items.length > 0
                ? `${items.length} sesi · urutan paling atas tampil lebih dulu di homepage`
                : "Belum ada sesi lari yang tersimpan."}
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-5 rounded-[24px] border-2 border-dashed border-ink/25 bg-white/60 px-6 py-12 text-center">
            <p className="font-display text-3xl font-black uppercase italic leading-none">
              Belum ada jadwal.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
              Tambahkan sesi lari pertama lewat formulir di bawah. Sesi yang
              ditampilkan akan muncul di bagian Jadwal homepage.
            </p>
          </div>
        ) : (
          <ol className="mt-5 space-y-4">
            {items.map((item, index) => (
              <li key={item.id}>
                <ScheduleItemCard
                  item={item}
                  index={index}
                  total={items.length}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="tambah-jadwal-title" className="admin-card">
        <h2
          id="tambah-jadwal-title"
          className="font-display text-3xl font-black uppercase italic leading-none sm:text-4xl"
        >
          Tambah sesi lari
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Sesi baru langsung tampil di homepage kalau opsi{" "}
          <strong className="font-semibold text-ink">Tampilkan di situs publik</strong>{" "}
          dicentang.
        </p>
        <div className="mt-5">
          <ScheduleAddForm />
        </div>
      </section>
    </div>
  );
}

function ScheduleAddForm() {
  const router = useRouter();
  const { state, formAction } = useAttemptedFormAction(createScheduleAction);
  const submitted = state.values;

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  return (
    <form key={state.attempt} action={formAction} noValidate>
      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border-2 border-red-700/30 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p
          role="status"
          className="mb-4 rounded-xl border-2 border-ink/15 bg-lime/50 px-4 py-3 text-sm font-medium leading-relaxed text-ink"
        >
          {state.message}
        </p>
      ) : null}

      <ScheduleFields
        idPrefix="tambah-jadwal"
        values={{
          day: textValue(submitted, "day"),
          title: textValue(submitted, "title"),
          time: textValue(submitted, "time"),
          distance: textValue(submitted, "distance"),
          meetingPoint: textValue(submitted, "meetingPoint"),
          mapsUrl: textValue(submitted, "mapsUrl"),
          isPublished: checkedValue(submitted, "isPublished", true),
        }}
        errors={state.fieldErrors ?? {}}
      />

      <div className="mt-5">
        <PendingSubmit
          pendingText="Menambahkan..."
          className="btn btn-primary min-h-12"
        >
          <span aria-hidden="true">+</span>
          Tambah sesi lari
        </PendingSubmit>
      </div>
    </form>
  );
}

function ScheduleItemCard({
  item,
  index,
  total,
}: {
  item: ScheduleItem;
  index: number;
  total: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"move" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const locked = busy !== null;
  const titleId = `jadwal-${item.id}-title`;

  async function handleMove(direction: "up" | "down") {
    setBusy("move");
    setError(null);
    const result = await moveScheduleAction({ id: item.id, direction });
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Hapus sesi lari "${item.title}" (${item.day})? Jadwal ini akan hilang dari situs publik.`,
    );
    if (!confirmed) return;

    setBusy("delete");
    setError(null);
    const result = await deleteScheduleAction(item.id);
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <article
      aria-labelledby={titleId}
      className={`rounded-2xl border-2 p-4 sm:p-5 ${
        item.isPublished
          ? "border-ink/10 bg-white"
          : "border-dashed border-ink/25 bg-white/70"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="inline-flex items-center rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase leading-none tracking-[0.16em] text-lime">
              {item.day}
            </span>
            <span className="font-display text-3xl font-black italic leading-none">
              {item.time}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              WIB
            </span>
            <span
              className={`admin-badge ${
                item.isPublished
                  ? "admin-badge-published"
                  : "admin-badge-draft"
              }`}
            >
              {item.isPublished ? "Tayang" : "Draf"}
            </span>
          </div>

          <h3
            id={titleId}
            className="mt-3 break-words font-display text-3xl font-black uppercase italic leading-[0.92]"
          >
            {item.title}
          </h3>

          <dl className="mt-3 space-y-1.5 text-sm leading-relaxed">
            <div className="flex flex-wrap gap-x-1.5">
              <dt className="font-bold text-muted">Jarak:</dt>
              <dd className="font-medium text-ink">{item.distance}</dd>
            </div>
            <div className="flex flex-wrap gap-x-1.5">
              <dt className="font-bold text-muted">Titik kumpul:</dt>
              <dd className="break-words font-medium text-ink">
                {item.meetingPoint}
              </dd>
            </div>
          </dl>

          {item.mapsUrl ? (
            <a
              href={item.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-bold underline decoration-2 underline-offset-2 hover:decoration-4"
            >
              Buka link Maps
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(terbuka di tab baru)</span>
            </a>
          ) : null}
        </div>

        <span
          aria-hidden="true"
          className="shrink-0 font-display text-4xl font-black italic leading-none text-ink/15"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/10 pt-4">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={`${titleId}-form`}
          className={`btn btn-sm ${open ? "btn-outline" : "btn-primary"}`}
        >
          {open ? "Tutup form" : "Edit jadwal"}
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleMove("up")}
            disabled={locked || index === 0}
            aria-label={`Naikkan urutan ${item.title}`}
            title="Naikkan urutan"
            className={iconButtonClass}
          >
            <span aria-hidden="true">↑</span>
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            disabled={locked || index === total - 1}
            aria-label={`Turunkan urutan ${item.title}`}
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

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium leading-relaxed text-red-800"
        >
          {error}
        </p>
      ) : null}

      {open ? (
        <div id={`${titleId}-form`} className="mt-4">
          <ScheduleEditForm item={item} onClose={() => setOpen(false)} />
        </div>
      ) : null}
    </article>
  );
}

function ScheduleEditForm({
  item,
  onClose,
}: {
  item: ScheduleItem;
  onClose: () => void;
}) {
  const router = useRouter();
  const { state, formAction } = useAttemptedFormAction(updateScheduleAction);
  const submitted = state.values;

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  return (
    <form
      key={state.attempt}
      action={formAction}
      noValidate
      className="border-t-2 border-dashed border-ink/10 pt-4"
    >
      <input type="hidden" name="id" value={item.id} />

      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border-2 border-red-700/30 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p
          role="status"
          className="mb-4 rounded-xl border-2 border-ink/15 bg-lime/50 px-4 py-3 text-sm font-medium leading-relaxed text-ink"
        >
          {state.message}
        </p>
      ) : null}

      <ScheduleFields
        idPrefix={`edit-${item.id}`}
        values={{
          day: textValue(submitted, "day", item.day),
          title: textValue(submitted, "title", item.title),
          time: textValue(submitted, "time", item.time),
          distance: textValue(submitted, "distance", item.distance),
          meetingPoint: textValue(submitted, "meetingPoint", item.meetingPoint),
          mapsUrl: textValue(submitted, "mapsUrl", item.mapsUrl ?? ""),
          isPublished: checkedValue(submitted, "isPublished", item.isPublished),
        }}
        errors={state.fieldErrors ?? {}}
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PendingSubmit
          pendingText="Menyimpan..."
          className="btn btn-primary btn-sm"
        >
          Simpan jadwal
        </PendingSubmit>
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
          Tutup
        </button>
      </div>
    </form>
  );
}
