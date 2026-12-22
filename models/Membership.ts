import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Many-to-many link between users and communities. One document per join. */
const membershipSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    community: { type: Schema.Types.ObjectId, ref: "Community", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// "Which communities has this user joined?" The unique rule also stops double joins.
membershipSchema.index({ user: 1, community: 1 }, { unique: true });
// "Who joined this community most recently?"
membershipSchema.index({ community: 1, createdAt: -1 });

export type MembershipRecord = InferSchemaType<typeof membershipSchema>;
export const Membership =
  (models.Membership as Model<MembershipRecord>) ?? model("Membership", membershipSchema);
