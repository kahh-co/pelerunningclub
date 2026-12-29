#!/usr/bin/env node
/**
 * Membuat kredensial moderator untuk environment variable.
 *
 * Pemakaian:
 *   npm run auth:setup
 *   npm run auth:setup -- email@kamu.com "password-pilihanmu"
 *
 * Jika password tidak diberikan, script membuat password acak yang kuat.
 */
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

const [, , emailArg, passwordArg] = process.argv;
const email = (emailArg || "moderator@pelerun.club").trim().toLowerCase();
const generatedPassword = !passwordArg;
const password =
  passwordArg || randomBytes(15).toString("base64url"); // 20 karakter

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Email tidak valid. Contoh: npm run auth:setup -- moderator@pelerun.club");
  process.exit(1);
}

if (password.length < 12) {
  console.error("Password minimal 12 karakter.");
  process.exit(1);
}

const salt = randomBytes(16);
const derived = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH);
// Format: scrypt:<salt>:<hash>. Sengaja tanpa karakter "$" supaya tidak
// terganggu ekspansi variabel saat file .env.local dibaca Next.js.
const hash = `scrypt:${salt.toString("base64url")}:${derived.toString("base64url")}`;
const secret = randomBytes(32).toString("base64url");

console.log("\nSalin baris berikut ke .env.local (lokal) atau Environment Variables Vercel:\n");
console.log(`MODERATOR_EMAIL=${email}`);
console.log(`MODERATOR_PASSWORD_HASH=${hash}`);
console.log(`AUTH_SECRET=${secret}`);
console.log(
  "\nJangan bagikan MODERATOR_PASSWORD_HASH dan AUTH_SECRET ke siapa pun. Simpan password di tempat aman.",
);

if (generatedPassword) {
  console.log(`\nPassword moderator yang dibuat otomatis: ${password}`);
  console.log("Catat password ini sekarang—password tidak ditampilkan lagi.\n");
} else {
  console.log("\nPassword memakai password yang kamu masukkan.\n");
}
