import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { unauthorized } from "./errors";
import { getActor } from "./services/users";

/** The signed-in user, confirmed against the database, or null. */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user?.id ? getActor(session.user.id) : null;
}

/** For Route Handlers: 401 when signed out. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

/** For pages: sends guests to sign in, then back to where they were going. */
export async function requirePageUser(returnTo: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}
