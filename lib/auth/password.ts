import "server-only";
import { scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

/**
 * Format hash: `scrypt:<salt base64url>:<hash base64url>`.
 * Dibuat oleh `npm run auth:setup` (scripts/setup-auth.mjs).
 * Pemisah ":" dipakai agar nilai hash tidak rusak oleh ekspansi variabel
 * `$` saat Next.js membaca file .env.local.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const trimmed = storedHash.trim();
  const separator = trimmed.includes(":") ? ":" : "$";
  const parts = trimmed.split(separator);
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  try {
    const salt = Buffer.from(parts[1], "base64url");
    const expected = Buffer.from(parts[2], "base64url");
    if (salt.length === 0 || expected.length !== KEY_LENGTH) return false;

    const derived = (await scrypt(
      password.normalize("NFKC"),
      salt,
      KEY_LENGTH,
    )) as Buffer;
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
