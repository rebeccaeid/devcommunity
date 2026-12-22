import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Own collection: a private, unbounded list that is paginated by save date. */
const bookmarkSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// "Has this user saved this post?" and protection against duplicates
bookmarkSchema.index({ user: 1, post: 1 }, { unique: true });
// /bookmarks, newest first
bookmarkSchema.index({ user: 1, createdAt: -1 });
// Clean-up when a post is deleted
bookmarkSchema.index({ post: 1 });

export type BookmarkRecord = InferSchemaType<typeof bookmarkSchema>;
export const Bookmark =
  (models.Bookmark as Model<BookmarkRecord>) ?? model("Bookmark", bookmarkSchema);
