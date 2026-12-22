import "server-only";
import { randomBytes } from "node:crypto";
import { connectToDatabase } from "@/lib/db";
import { notFoundError } from "@/lib/errors";
import { paginate, skipFor } from "@/lib/pagination";
import type { Actor } from "@/lib/permissions";
import { escapeRegex, slugify } from "@/lib/text";
import { User } from "@/models";
import type { UpdateProfileInput } from "@/schemas/profile";
import type { ListDevelopersQuery } from "@/schemas/query";
import type { DeveloperCardData, DeveloperProfile, Paginated } from "@/types";
import { isDuplicateKey, toAuthor, toDeveloperCard, type LeanUser } from "./mappers";

type OAuthIdentity = {
  provider: string;
  providerAccountId: string;
  name: string;
  email?: string | null;
  image?: string | null;
  preferredUsername?: string;
};

/**
 * Finds or creates the user behind an OAuth account.
 *
 * Accounts are matched by provider + provider id, never by email: linking on a
 * matching email would let whoever controls that address at one provider take
 * over a profile made with the other.
 */
export async function upsertOAuthUser(identity: OAuthIdentity): Promise<{ id: string }> {
  await connectToDatabase();
  const { provider, providerAccountId } = identity;
  const byAccount = { accounts: { $elemMatch: { provider, providerAccountId } } };

  // The avatar is refreshed on each sign-in; name stays as the user last set it.
  const existing = await User.findOneAndUpdate(
    byAccount,
    { $set: { image: identity.image ?? "", ...(identity.email && { email: identity.email }) } },
    { returnDocument: "after" },
  ).lean();
  if (existing) return { id: existing._id.toString() };

  const base = slugify(identity.preferredUsername || identity.name).slice(0, 30) || "developer";
  for (let attempt = 0; attempt < 5; attempt++) {
    const username = attempt === 0 ? base : `${base}-${randomBytes(2).toString("hex")}`;
    try {
      const user = await User.create({
        name: identity.name.slice(0, 80),
        username,
        email: identity.email ?? undefined,
        image: identity.image ?? "",
        accounts: [{ provider, providerAccountId }],
      });
      return { id: user._id.toString() };
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
      // Either the username is taken, or a parallel sign-in just created this user.
      const created = await User.findOne(byAccount).lean();
      if (created) return { id: created._id.toString() };
    }
  }
  throw new Error("Could not allocate a username");
}

/** Role is read from the database each time, so a demoted admin loses access at once. */
export async function getActor(id: string): Promise<(Actor & { username: string; name: string; image: string }) | null> {
  await connectToDatabase();
  const user = await User.findById(id).select("name username image role").lean<LeanUser>();
  return user && { ...toAuthor(user), role: user.role };
}

export async function getProfile(username: string): Promise<DeveloperProfile | null> {
  await connectToDatabase();
  const user = await User.findOne({ username }).lean<LeanUser>();
  if (!user) return null;
  return { ...toDeveloperCard(user), bio: user.bio, location: user.location, website: user.website };
}

export async function listDevelopers(query: ListDevelopersQuery): Promise<Paginated<DeveloperCardData>> {
  await connectToDatabase();
  const pattern = query.search && { $regex: escapeRegex(query.search), $options: "i" };
  const filter = pattern ? { $or: [{ name: pattern }, { username: pattern }, { skills: pattern }] } : {};
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skipFor(query))
      .limit(query.limit)
      .select("name username image headline skills createdAt")
      .lean<LeanUser[]>(),
    User.countDocuments(filter),
  ]);
  return paginate(users.map(toDeveloperCard), total, query);
}

/** There is no "which user" argument to abuse: an actor can only update themselves. */
export async function updateProfile(actor: Actor, input: UpdateProfileInput): Promise<DeveloperProfile> {
  await connectToDatabase();
  const user = await User.findByIdAndUpdate(
    actor.id,
    { $set: input },
    { returnDocument: "after", runValidators: true },
  ).lean<LeanUser>();
  if (!user) throw notFoundError("User");
  return { ...toDeveloperCard(user), bio: user.bio, location: user.location, website: user.website };
}
