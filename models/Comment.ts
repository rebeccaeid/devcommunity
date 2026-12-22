import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Referenced, not embedded in Post: comments grow without limit, are paginated,
 * are written by other people, and are deleted one at a time.
 */
const commentSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true, immutable: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

// Newest comments of one post, page by page
commentSchema.index({ post: 1, createdAt: -1 });

export type CommentRecord = InferSchemaType<typeof commentSchema>;
export const Comment =
  (models.Comment as Model<CommentRecord>) ?? model("Comment", commentSchema);
