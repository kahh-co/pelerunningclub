/** Tipe bersama untuk hasil Server Action yang dipanggil langsung dari client. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/**
 * Nilai isian form yang dikembalikan server supaya form tidak kosong setelah
 * React mereset input tak-terkontrol di akhir aksi.
 */
export type FormValues = Record<string, string | boolean>;

/** State untuk form yang memakai `useActionState`. */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: FormValues;
};

export const initialFormState: FormState = { status: "idle" };

export function actionOk(): ActionResult<undefined>;
export function actionOk<T>(data: T): ActionResult<T>;
export function actionOk<T>(data?: T): ActionResult<T> {
  return { ok: true, data: data as T };
}

export function actionError<T = never>(
  error: string,
  fieldErrors?: Record<string, string>,
): ActionResult<T> {
  return { ok: false, error, fieldErrors };
}

export function formError(
  message: string,
  fieldErrors?: Record<string, string>,
  values?: FormValues,
): FormState {
  return { status: "error", message, fieldErrors, values };
}

export function formSuccess(message: string, values?: FormValues): FormState {
  return { status: "success", message, values };
}

/** Ambil pesan error yang layak ditampilkan dari error Supabase / Error biasa. */
export function describeError(error: unknown, fallback: string): string {
  const raw =
    error && typeof error === "object" && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : typeof error === "string"
        ? error
        : "";
  const message = raw.trim();

  if (/relation .* does not exist|could not find the table/i.test(message)) {
    return "Tabel database belum dibuat. Jalankan file supabase/setup.sql di Supabase SQL Editor.";
  }
  if (/bucket not found/i.test(message)) {
    return "Bucket Storage `media` belum ada. Jalankan file supabase/setup.sql atau buat bucket publik bernama `media`.";
  }
  if (/duplicate key|unique constraint/i.test(message)) {
    return "Data yang sama sudah ada.";
  }
  if (/Invalid API key|JWT|apikey/i.test(message)) {
    return "Kunci Supabase tidak valid. Periksa NEXT_PUBLIC_SUPABASE_ANON_KEY dan SUPABASE_SERVICE_ROLE_KEY.";
  }
  if (message && message.length <= 240) return message;
  return fallback;
}
