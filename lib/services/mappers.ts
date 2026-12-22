import type { Types } from "mongoose";
import type { CommunityRecord, PostRecord, UserRecord } from "@/models";
import type {
  AuthorSummary,
  CommunityCardData,
  CommunitySummary,
  DeveloperCardData,
  PostCardData,
} from "@/types";

/**
 * Mongo documents -> plain objects. Each mapper names the fields it lets out, so
 * a new private field on a model can't leak to the browser by accident.
 */
export type WithId<T> = T & { _id: Types.ObjectId };
export type LeanUser = WithId<UserRecord>;
export type LeanCommunity = WithId<CommunityRecord>;
export type LeanPost = Omit<WithId<PostRecord>, "author" | "community"> & {
  author: LeanUser;
  community: LeanCommunity;
};

export const AUTHOR_FIELDS = "name username image";
export const COMMUNITY_FIELDS = "name slug mark color";

export const toAuthor = (user: LeanUser): AuthorSummary => ({
  id: user._id.toString(),
  name: user.name,
  username: user.username,
  image: user.image,
});

export const toDeveloperCard = (user: LeanUser): DeveloperCardData => ({
  ...toAuthor(user),
  headline: user.headline,
  skills: user.skills,
  joinedAt: user.createdAt.toISOString(),
});

export const toCommunity = (community: LeanCommunity): CommunitySummary => ({
  id: community._id.toString(),
  name: community.name,
  slug: community.slug,
  mark: community.mark,
  color: community.color,
});

export const toCommunityCard = (community: LeanCommunity): CommunityCardData => ({
  ...toCommunity(community),
  description: community.description,
  topics: community.topics,
  memberCount: community.memberCount,
});

export const toPostCard = (post: LeanPost): PostCardData => ({
  id: post._id.toString(),
  title: post.title,
  slug: post.slug,
  excerpt: post.excerpt,
  tags: post.tags,
  status: post.status,
  publishedAt: post.publishedAt?.toISOString() ?? null,
  updatedAt: post.updatedAt.toISOString(),
  readingMinutes: post.readingMinutes,
  commentCount: post.commentCount,
  author: toAuthor(post.author),
  community: toCommunity(post.community),
});

export const isDuplicateKey = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === 11000;
