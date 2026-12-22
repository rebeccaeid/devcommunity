import "server-only";
import { randomBytes } from "node:crypto";
import type { QueryFilter } from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { badRequest, forbidden, notFoundError } from "@/lib/errors";
import { paginate, skipFor } from "@/lib/pagination";
import { canDeletePost, canEditPost, type Actor } from "@/lib/permissions";
import { readingMinutes, slugify } from "@/lib/text";
import { Bookmark, Comment, Community, Post, User, type PostRecord } from "@/models";
import { normalizeTag } from "@/schemas/common";
import type { CreatePostInput, ListPostsQuery, UpdatePostInput } from "@/schemas/post";
import type { Paginated, PostCardData, PostDetail, TopicCount } from "@/types";
import { AUTHOR_FIELDS, COMMUNITY_FIELDS, toPostCard, type LeanPost } from "./mappers";

const withRelations = [
  { path: "author", select: AUTHOR_FIELDS },
  { path: "community", select: COMMUNITY_FIELDS },
];

/**
 * Every word must match ("react hooks" means both), so each is sent as a phrase.
 * The tag clause lets "Next.js" find posts tagged "nextjs".
 */
function searchFilter(search: string): QueryFilter<PostRecord> {
  const words = search.replace(/"/g, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return {};
  const text = { $text: { $search: words.map((word) => `"${word}"`).join(" ") } };
  const tag = normalizeTag(search);
  return tag ? { $or: [text, { tags: tag }] } : text;
}

export async function listPosts(query: ListPostsQuery): Promise<Paginated<PostCardData>> {
  await connectToDatabase();
  const filter: QueryFilter<PostRecord> = { status: "published" };

  // Filters arrive as readable slugs and are resolved to ids before the main query.
  if (query.community) {
    const community = await Community.findOne({ slug: query.community }).select("_id").lean();
    if (!community) return paginate([], 0, query);
    filter.community = community._id;
  }
  if (query.author) {
    const author = await User.findOne({ username: query.author }).select("_id").lean();
    if (!author) return paginate([], 0, query);
    filter.author = author._id;
  }
  if (query.topic) filter.tags = query.topic;
  if (query.search) Object.assign(filter, searchFilter(query.search));

  const [posts, total] = await Promise.all([
    Post.find(filter)
      // _id breaks ties, so a post can't appear on two pages.
      .sort(
        query.sort === "popular"
          ? { bookmarkCount: -1, commentCount: -1, publishedAt: -1, _id: -1 }
          : { publishedAt: -1, _id: -1 },
      )
      .skip(skipFor(query))
      .limit(query.limit)
      .select("-content")
      .populate(withRelations)
      .lean<LeanPost[]>(),
    Post.countDocuments(filter),
  ]);
  return paginate(posts.map(toPostCard), total, query);
}

export async function getPublishedPost(slug: string): Promise<PostDetail | null> {
  await connectToDatabase();
  const post = await Post.findOne({ slug, status: "published" }).populate(withRelations).lean<LeanPost>();
  return post && { ...toPostCard(post), content: post.content };
}

/** Drafts exist only for their author; to anyone else they are simply not found. */
export async function getPostById(id: string, viewerId: string | null): Promise<PostDetail> {
  await connectToDatabase();
  const post = await Post.findById(id).populate(withRelations).lean<LeanPost>();
  if (!post || (post.status === "draft" && post.author._id.toString() !== viewerId)) {
    throw notFoundError("Post");
  }
  return { ...toPostCard(post), content: post.content };
}

/** For the edit page: 404 if missing, 403 if it belongs to someone else. */
export async function getPostForEditing(actor: Actor, slug: string): Promise<PostDetail> {
  await connectToDatabase();
  const found = await Post.findOne({ slug }).select("_id").lean();
  if (!found) throw notFoundError("Post");
  const post = await getPostById(found._id.toString(), actor.id);
  if (!canEditPost(actor, post.author.id)) throw forbidden("Only the author can edit this post.");
  return post;
}

export async function listOwnPosts(actor: Actor): Promise<PostCardData[]> {
  await connectToDatabase();
  const posts = await Post.find({ author: actor.id })
    .sort({ updatedAt: -1 })
    .limit(100)
    .select("-content")
    .populate(withRelations)
    .lean<LeanPost[]>();
  return posts.map(toPostCard);
}

export async function listTopics(limit = 50): Promise<TopicCount[]> {
  await connectToDatabase();
  const rows = await Post.aggregate<{ _id: string; count: number }>([
    { $match: { status: "published" } },
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: limit },
  ]);
  return rows.map((row) => ({ topic: row._id, count: row.count }));
}

async function assertCommunityExists(id: string) {
  if (!(await Community.exists({ _id: id }))) {
    throw badRequest("Some of the input is not valid.", { communityId: "This community does not exist" });
  }
}

export async function createPost(actor: Actor, input: CreatePostInput): Promise<PostDetail> {
  await connectToDatabase();
  const { communityId, ...fields } = input;
  await assertCommunityExists(communityId);
  const post = await Post.create({
    ...fields,
    community: communityId,
    author: actor.id,
    // The random suffix keeps two posts with one title apart. The slug never
    // changes afterwards, so shared links survive a retitle.
    slug: `${slugify(fields.title) || "post"}-${randomBytes(3).toString("hex")}`,
    readingMinutes: readingMinutes(fields.content),
    publishedAt: fields.status === "published" ? new Date() : null,
  });
  return getPostById(post._id.toString(), actor.id);
}

/** `before` is returned so the caller can refresh pages the post has just left. */
export async function updatePost(actor: Actor, id: string, input: UpdatePostInput) {
  const before = await getPostById(id, actor.id);
  if (!canEditPost(actor, before.author.id)) throw forbidden("Only the author can edit this post.");

  const { communityId, ...fields } = input;
  if (communityId) await assertCommunityExists(communityId);
  await Post.updateOne(
    { _id: id, author: actor.id },
    {
      $set: {
        ...fields,
        ...(communityId && { community: communityId }),
        ...(fields.content && { readingMinutes: readingMinutes(fields.content) }),
        // Set once: republishing an old post doesn't push it back to the top.
        ...(fields.status === "published" && !before.publishedAt && { publishedAt: new Date() }),
      },
    },
    { runValidators: true },
  );
  return { before, after: await getPostById(id, actor.id) };
}

export async function deletePost(actor: Actor, id: string): Promise<PostDetail> {
  const post = await getPostById(id, actor.id);
  if (!canDeletePost(actor, post.author.id)) throw forbidden("Only the author can delete this post.");
  // The post goes first: if a clean-up step fails, what remains is unreachable
  // leftovers rather than a visible post that has lost its comments.
  await Post.deleteOne({ _id: id });
  await Promise.all([Comment.deleteMany({ post: id }), Bookmark.deleteMany({ post: id })]);
  return post;
}
