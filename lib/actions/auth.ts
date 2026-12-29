"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  destroyModeratorSession,
  startModeratorSession,
} from "@/lib/auth/moderator";
import { verifyPassword } from "@/lib/auth/password";
import { isAuthConfigured } from "@/lib/auth/session";
import { formError, type FormState } from "@/lib/forms";
import { loginSchema, validationMessages } from "@/lib/validation";

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_CLIENTS = 2000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function pruneAttempts(now: number): void {
  for (const [key, entry] of attempts) {
    if (entry.resetAt <= now) attempts.delete(key);
  }
  let excess = attempts.size - MAX_TRACKED_CLIENTS;
  if (excess <= 0) return;
  for (const key of attempts.keys()) {
    attempts.delete(key);
    if (--excess <= 0) break;
  }
}

function safeEqualText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

async function getClientKey(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headerStore.get("x-real-ip") ?? "unknown";
}

function safeNextPath(value: string): string {
  const next = value.trim();
  if (
    next.startsWith("/moderator") &&
    !next.startsWith("//") &&
    !next.startsWith("/moderator/login")
  ) {
    return next;
  }
  return "/moderator";
}

export async function loginAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? "",
  });

  if (!parsed.success) {
    const { message, fieldErrors } = validationMessages(parsed.error);
    return formError(message, fieldErrors);
  }

  if (!isAuthConfigured()) {
    return formError(
      "Login moderator belum dikonfigurasi. Jalankan `npm run auth:setup`, lalu isi MODERATOR_EMAIL, MODERATOR_PASSWORD_HASH, dan AUTH_SECRET di environment.",
    );
  }

  const clientKey = await getClientKey();
  const now = Date.now();
  pruneAttempts(now);
  const current = attempts.get(clientKey);
  if (current && current.resetAt > now && current.count >= MAX_ATTEMPTS) {
    const minutes = Math.max(1, Math.ceil((current.resetAt - now) / 60000));
    return formError(`Terlalu banyak percobaan masuk. Coba lagi dalam ${minutes} menit.`);
  }

  const expectedEmail = (process.env.MODERATOR_EMAIL ?? "").trim().toLowerCase();
  const storedHash = (process.env.MODERATOR_PASSWORD_HASH ?? "").trim();
  const passwordOk = storedHash
    ? await verifyPassword(parsed.data.password, storedHash)
    : false;
  const emailOk = safeEqualText(parsed.data.email.trim().toLowerCase(), expectedEmail);

  if (!passwordOk || !emailOk) {
    const entry = attempts.get(clientKey);
    attempts.set(clientKey, {
      count: (entry?.count ?? 0) + 1,
      resetAt: entry?.resetAt && entry.resetAt > now ? entry.resetAt : now + WINDOW_MS,
    });
    return formError("Email atau password salah.");
  }

  attempts.delete(clientKey);
  await startModeratorSession(expectedEmail);
  redirect(safeNextPath(parsed.data.next));
}

export async function logoutAction(): Promise<void> {
  await destroyModeratorSession();
  redirect("/moderator/login");
}
