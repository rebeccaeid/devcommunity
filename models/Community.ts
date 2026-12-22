import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Members are NOT an array here: that would grow without bound and be rewritten
 * on every join. They live in Membership; `memberCount` is a cached total.
 */
const communitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true },
    description: { type: String, required: true, maxlength: 300 },
    // One or two characters shown in the community's tile, and its colour.
    mark: { type: String, required: true, maxlength: 3 },
    color: { type: String, required: true, match: /^#[0-9a-f]{6}$/i },
    // Embedded: a short list that is always read with the community.
    topics: { type: [String], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    memberCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

// /communities/[slug] and ?community= filters
communitySchema.index({ slug: 1 }, { unique: true });
// Directory order: largest first
communitySchema.index({ memberCount: -1, name: 1 });

export type CommunityRecord = InferSchemaType<typeof communitySchema>;
export const Community =
  (models.Community as Model<CommunityRecord>) ?? model("Community", communitySchema);
