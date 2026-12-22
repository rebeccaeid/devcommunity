import "server-only";
import { connectToDatabase } from "@/lib/db";
import { forbidden, notFoundError } from "@/lib/errors";
import { paginate, skipFor } from "@/lib/pagination";
import { canDeleteComment, type Actor } from "@/lib/permissions";
import { Comment, Post, type CommentRecord } from "@/models";
import type { CommentData, Paginated } from "@/types";
import { AUTHOR_FIELDS, toAuthor, type LeanUser, type WithId } from "./mappers";

type LeanComment = Omit<WithId<CommentRecord>, "author"> & { author: LeanUser };

const toComment = (comment: LeanComment): CommentData => ({
  id: comment._id.toString(),
  body: comment.body,
  createdAt: comment.createdAt.toISOString(),
  author: toAuthor(comment.author),
});

async function assertPublished(postId: string) {
  if (!(await Post.exists({ _id: postId, status: "published" }))) throw notFoundError("Post");
}

export async function listComments(
  postId: string,
  query: { page: number; limit: number },
): Promise<Paginated<CommentData>> {
  await connectToDatabase();
  await assertPublished(postId);
  const [comments, total] = await Promise.all([
    Comment.find({ post: postId })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skipFor(query))
      .limit(query.limit)
      .populate("author", AUTHOR_FIELDS)
      .lean<LeanComment[]>(),
    Comment.countDocuments({ post: postId }),
  ]);
  return paginate(comments.map(toComment), total, query);
}

export async function addComment(actor: Actor, postId: string, body: string): Promise<CommentData> {
  await connectToDatabase();
  await assertPublished(postId);
  const created = await Comment.create({ post: postId, author: actor.id, body });
  await Post.updateOne({ _id: postId }, { $inc: { commentCount: 1 } }, { timestamps: false });
  const comment = await Comment.findById(created._id).populate("author", AUTHOR_FIELDS).lean<LeanComment>();
  if (!comment) throw notFoundError("Comment");
  return toComment(comment);
}

export async function deleteComment(actor: Actor, commentId: string): Promise<void> {
  await connectToDatabase();
  const comment = await Comment.findById(commentId).lean();
  if (!comment) throw notFoundError("Comment");
  if (!canDeleteComment(actor, comment.author.toString())) {
    throw forbidden("Only the person who wrote this comment can delete it.");
  }
  const { deletedCount } = await Comment.deleteOne({ _id: commentId });
  if (deletedCount > 0) {
    await Post.updateOne({ _id: comment.post }, { $inc: { commentCount: -1 } }, { timestamps: false });
  }
}
