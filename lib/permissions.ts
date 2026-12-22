/**
 * Every ownership rule in the product, as pure functions. `actor` always comes
 * from the server session and `ownerId` from the database, never from the browser.
 */
export type Actor = { id: string; role: "user" | "admin" };

/** Only the author may change what a post says. Admins may not put words in their mouth. */
export const canEditPost = (actor: Actor, ownerId: string) => actor.id === ownerId;

/** Admins may remove posts, for moderation. */
export const canDeletePost = (actor: Actor, ownerId: string) =>
  actor.id === ownerId || actor.role === "admin";

export const canDeleteComment = (actor: Actor, ownerId: string) =>
  actor.id === ownerId || actor.role === "admin";
