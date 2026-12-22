import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * Identity fields (name, image, email, accounts) come from OAuth.
 * Profile fields (headline, bio, skills, ...) are edited by the user in /settings.
 *
 * `accounts` is embedded: it is tiny, bounded by the number of providers, and
 * only ever read together with its user.
 */
const accountSchema = new Schema(
  {
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, immutable: true },
    // Private: excluded from every query unless explicitly selected.
    email: { type: String, select: false },
    accounts: { type: [accountSchema], select: false, default: [] },
    image: { type: String, default: "" },
    role: { type: String, enum: ["user", "admin"], default: "user", required: true },
    headline: { type: String, default: "", maxlength: 100 },
    bio: { type: String, default: "", maxlength: 500 },
    location: { type: String, default: "", maxlength: 80 },
    website: { type: String, default: "", maxlength: 200 },
    skills: { type: [String], default: [] },
  },
  { timestamps: true },
);

// Public profile lookup: /profile/[username]
userSchema.index({ username: 1 }, { unique: true });
// OAuth sign-in lookup. Partial, so users without accounts (seed data) don't collide.
userSchema.index(
  { "accounts.provider": 1, "accounts.providerAccountId": 1 },
  { unique: true, partialFilterExpression: { "accounts.provider": { $exists: true } } },
);
// Developer directory, newest first
userSchema.index({ createdAt: -1 });

export type UserRecord = InferSchemaType<typeof userSchema>;
export const User = (models.User as Model<UserRecord>) ?? model("User", userSchema);
