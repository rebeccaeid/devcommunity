import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { connectToDatabase } from "@/lib/db";
import type { Actor } from "@/lib/permissions";
import { Bookmark, Comment, Community, Membership, Post, User } from "@/models";
import type { CreatePostInput } from "@/schemas/post";

export function setUpDatabase(name: string) {
  beforeAll(async () => {
    process.env.MONGODB_URI = `${process.env.TEST_MONGODB_URI}${name}`;
    await connectToDatabase();
    // Unique and text indexes must exist before tests rely on them.
    await Promise.all([User, Community, Membership, Post, Comment, Bookmark].map((model) => model.init()));
  });
  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
  });
  afterAll(() => mongoose.disconnect());
}

let counter = 0;

export async function makeUser(role: "user" | "admin" = "user"): Promise<Actor & { username: string }> {
  const username = `user-${++counter}`;
  const user = await User.create({ name: `User ${counter}`, username, role });
  return { id: user._id.toString(), role, username };
}

export async function makeCommunity(owner: Actor) {
  const slug = `community-${++counter}`;
  const community = await Community.create({
    name: slug, slug, mark: "C", color: "#ffffff", description: "For tests", topics: [], createdBy: owner.id,
  });
  return { id: community._id.toString(), slug };
}

export const postInput = (communityId: string, extra: Partial<CreatePostInput> = {}): CreatePostInput => ({
  title: "A perfectly good title",
  excerpt: "A summary that is long enough to pass.",
  content: "Some words about the subject. ".repeat(5),
  communityId,
  tags: ["testing"],
  status: "published",
  ...extra,
});
