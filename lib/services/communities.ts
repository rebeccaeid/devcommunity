import "server-only";
import { connectToDatabase } from "@/lib/db";
import { notFoundError } from "@/lib/errors";
import { paginate, skipFor } from "@/lib/pagination";
import type { Actor } from "@/lib/permissions";
import { escapeRegex } from "@/lib/text";
import { Community, Membership } from "@/models";
import type { ListCommunitiesQuery } from "@/schemas/query";
import type { AuthorSummary, CommunityCardData, CommunitySummary, Paginated } from "@/types";
import {
  AUTHOR_FIELDS,
  COMMUNITY_FIELDS,
  isDuplicateKey,
  toAuthor,
  toCommunity,
  toCommunityCard,
  type LeanCommunity,
  type LeanUser,
} from "./mappers";

export async function listCommunities(query: ListCommunitiesQuery): Promise<Paginated<CommunityCardData>> {
  await connectToDatabase();
  // A partial match suits a short directory ("lara" finds Laravel). The collection
  // is small, so the unanchored regex is cheaper than keeping a text index.
  const pattern = query.search && { $regex: escapeRegex(query.search), $options: "i" };
  const filter = {
    ...(pattern && { $or: [{ name: pattern }, { description: pattern }, { topics: pattern }] }),
    ...(query.topic && { topics: query.topic }),
  };
  const [communities, total] = await Promise.all([
    Community.find(filter)
      .sort({ memberCount: -1, name: 1 })
      .skip(skipFor(query))
      .limit(query.limit)
      .lean<LeanCommunity[]>(),
    Community.countDocuments(filter),
  ]);
  return paginate(communities.map(toCommunityCard), total, query);
}

export async function getCommunityBySlug(slug: string): Promise<CommunityCardData | null> {
  await connectToDatabase();
  const community = await Community.findOne({ slug }).lean<LeanCommunity>();
  return community && toCommunityCard(community);
}

/** Every community, name only: for the editor's picker and the blog filter. */
export async function listCommunityOptions(): Promise<CommunitySummary[]> {
  await connectToDatabase();
  const communities = await Community.find()
    .sort({ name: 1 })
    .select(COMMUNITY_FIELDS)
    .lean<LeanCommunity[]>();
  return communities.map(toCommunity);
}

export async function listRecentMembers(communityId: string, limit = 8): Promise<AuthorSummary[]> {
  await connectToDatabase();
  const memberships = await Membership.find({ community: communityId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", AUTHOR_FIELDS)
    .lean<{ user: LeanUser }[]>();
  return memberships.map((membership) => toAuthor(membership.user));
}

export async function listJoinedCommunities(userId: string): Promise<CommunitySummary[]> {
  await connectToDatabase();
  const memberships = await Membership.find({ user: userId })
    .populate("community", COMMUNITY_FIELDS)
    .lean<{ community: LeanCommunity }[]>();
  return memberships
    .map((membership) => toCommunity(membership.community))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function listJoinedCommunityIds(userId: string): Promise<string[]> {
  await connectToDatabase();
  const memberships = await Membership.find({ user: userId }).select("community -_id").lean();
  return memberships.map((membership) => membership.community.toString());
}

/**
 * Idempotent. The unique index decides who really joined, so two quick clicks
 * can't create two memberships or count one person twice.
 */
export async function joinCommunity(actor: Actor, communityId: string) {
  await connectToDatabase();
  const community = await Community.findById(communityId).lean<LeanCommunity>();
  if (!community) throw notFoundError("Community");
  let created = false;
  try {
    await Membership.create({ user: actor.id, community: communityId });
    created = true;
    await Community.updateOne({ _id: communityId }, { $inc: { memberCount: 1 } });
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
  }
  return { slug: community.slug, created };
}

export async function leaveCommunity(actor: Actor, communityId: string) {
  await connectToDatabase();
  const community = await Community.findById(communityId).lean<LeanCommunity>();
  if (!community) throw notFoundError("Community");
  const { deletedCount } = await Membership.deleteOne({ user: actor.id, community: communityId });
  if (deletedCount > 0) {
    await Community.updateOne({ _id: communityId }, { $inc: { memberCount: -1 } });
  }
  return { slug: community.slug };
}
