"use client";

import { useActionState } from "react";
import { initialFormState, type FormState, type FormValues } from "@/lib/forms";

export type AttemptedFormState = FormState & { attempt: number };

type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

/**
 * Pembungkus `useActionState` yang menandai setiap percobaan submit dengan
 * nomor urut (`attempt`). Nomor ini dipakai sebagai `key` form: setelah aksi
 * selesai (termasuk gagal validasi) React 19 mereset input tak-terkontrol,
 * jadi form di-remount dengan `state.values` sebagai nilai default supaya
 * ketikan pengguna tidak hilang.
 */
export function useAttemptedFormAction(action: FormAction) {
  const [state, formAction] = useActionState<AttemptedFormState, FormData>(
    async (previous, formData) => {
      const result = await action(previous, formData);
      return { ...result, attempt: previous.attempt + 1 };
    },
    { ...initialFormState, attempt: 0 },
  );

  return { state, formAction };
}

/** Ambil nilai teks hasil submit, atau `fallback` bila belum ada. */
export function textValue(
  values: FormValues | undefined,
  key: string,
  fallback = "",
): string {
  const value = values?.[key];
  return typeof value === "string" ? value : fallback;
}

/** Ambil nilai checkbox hasil submit, atau `fallback` bila belum ada. */
export function checkedValue(
  values: FormValues | undefined,
  key: string,
  fallback = false,
): boolean {
  const value = values?.[key];
  return typeof value === "boolean" ? value : fallback;
}
