import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifySessionToken,
  type ModeratorSession,
} from "./session";

export const getModeratorSession = cache(
  async (): Promise<ModeratorSession | null> => {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    return verifySessionToken(token);
  },
);

export async function isModerator(): Promise<boolean> {
  return Boolean(await getModeratorSession());
}

/** Dipakai di layout/halaman moderator: arahkan ke halaman login jika belum masuk. */
export async function requireModerator(): Promise<ModeratorSession> {
  const session = await getModeratorSession();
  if (!session) {
    redirect("/moderator/login");
  }
  return session;
}

export async function startModeratorSession(email: string): Promise<void> {
  const token = await createSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroyModeratorSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
