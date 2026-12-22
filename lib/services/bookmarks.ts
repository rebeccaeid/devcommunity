import "server-only";
import { connectToDatabase } from "@/lib/db";
import { notFoundError } from "@/lib/errors";
import { paginate, skipFor } from "@/lib/pagination";
import type { Actor } from "@/lib/permissions";
import { Bookmark, Post } from "@/models";
import type { Paginated, PostCardData } from "@/types";
import { AUTHOR_FIELDS, COMMUNITY_FIELDS, isDuplicateKey, toPostCard, type LeanPost } from "./mappers";

export async function addBookmark(actor: Actor, postId: string): Promise<{ created: boolean }> {
  await connectToDatabase();
  if (!(await Post.exists({ _id: postId, status: "published" }))) throw notFoundError("Post");
  try {
    await Bookmark.create({ user: actor.id, post: postId });
  } catch (error) {
    if (isDuplicateKey(error)) return { created: false };
    throw error;
  }
  await Post.updateOne({ _id: postId }, { $inc: { bookmarkCount: 1 } }, { timestamps: false });
  return { created: true };
}

export async function removeBookmark(actor: Actor, postId: string): Promise<void> {
  await connectToDatabase();
  const { deletedCount } = await Bookmark.deleteOne({ user: actor.id, post: postId });
  if (deletedCount > 0) {
    await Post.updateOne({ _id: postId }, { $inc: { bookmarkCount: -1 } }, { timestamps: false });
  }
}

export async function listSavedPostIds(userId: string): Promise<string[]> {
  await connectToDatabase();
  const bookmarks = await Bookmark.find({ user: userId }).select("post -_id").lean();
  return bookmarks.map((bookmark) => bookmark.post.toString());
}

export async function listBookmarks(
  actor: Actor,
  query: { page: number; limit: number },
): Promise<Paginated<PostCardData>> {
  await connectToDatabase();
  const [bookmarks, total] = await Promise.all([
    Bookmark.find({ user: actor.id })
      .sort({ createdAt: -1 })
      .skip(skipFor(query))
      .limit(query.limit)
      .populate({
        path: "post",
        select: "-content",
        // A saved post that went back to draft is hidden until it is published again.
        match: { status: "published" },
        populate: [
          { path: "author", select: AUTHOR_FIELDS },
          { path: "community", select: COMMUNITY_FIELDS },
        ],
      })
      .lean<{ post: LeanPost | null }[]>(),
    Bookmark.countDocuments({ user: actor.id }),
  ]);
  const posts = bookmarks.flatMap(({ post }) => (post ? [toPostCard(post)] : []));
  return paginate(posts, total, query);
}
