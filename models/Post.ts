import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Author and community are references: both are shared by many posts and change
 * independently. Tags are embedded strings: short, bounded, and read with the post.
 */
const postSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, immutable: true },
    excerpt: { type: String, required: true, maxlength: 240 },
    content: { type: String, required: true, maxlength: 50_000 },
    tags: { type: [String], default: [] },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
    community: { type: Schema.Types.ObjectId, ref: "Community", required: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", required: true },
    publishedAt: { type: Date, default: null },
    readingMinutes: { type: Number, default: 1 },
    // Cached totals so lists don't count two collections per row.
    commentCount: { type: Number, default: 0, min: 0 },
    bookmarkCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// /blogs/[slug]
postSchema.index({ slug: 1 }, { unique: true });
// Every public list filters on status and sorts by newest. Each index below serves
// one real filter: none, community, topic, author.
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ community: 1, status: 1, publishedAt: -1 });
postSchema.index({ tags: 1, status: 1, publishedAt: -1 });
postSchema.index({ author: 1, status: 1, publishedAt: -1 });
// sort=popular
postSchema.index({ status: 1, bookmarkCount: -1, commentCount: -1, publishedAt: -1 });
// ?search=  (a title match counts more than a body match)
postSchema.index(
  { title: "text", tags: "text", excerpt: "text", content: "text" },
  { weights: { title: 10, tags: 6, excerpt: 4, content: 1 }, name: "post_text" },
);

export type PostRecord = InferSchemaType<typeof postSchema>;
export const Post = (models.Post as Model<PostRecord>) ?? model("Post", postSchema);
