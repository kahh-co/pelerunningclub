import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "pelerun_moderator_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

export type ModeratorSession = {
  email: string;
  role: "moderator";
};

function getSecretKey(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

export function isAuthConfigured(): boolean {
  return Boolean(
    process.env.MODERATOR_EMAIL?.trim() &&
      process.env.MODERATOR_PASSWORD_HASH?.trim() &&
      getSecretKey(),
  );
}

export async function createSessionToken(email: string): Promise<string> {
  const secret = getSecretKey();
  if (!secret) {
    throw new Error("AUTH_SECRET belum diatur atau kurang dari 32 karakter.");
  }

  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ role: "moderator", email: email.trim().toLowerCase() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(now)
    .setExpirationTime(now + SESSION_MAX_AGE)
    .sign(secret);
}

export async function verifySessionToken(
  token: string | undefined | null,
): Promise<ModeratorSession | null> {
  if (!token) return null;
  const secret = getSecretKey();
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    if (payload.role !== "moderator" || typeof payload.email !== "string") {
      return null;
    }
    return { email: payload.email, role: "moderator" };
  } catch {
    return null;
  }
}
