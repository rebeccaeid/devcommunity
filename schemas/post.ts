import { z } from "zod";
import { limitSchema, OBJECT_ID, pageSchema, searchSchema, slugSchema, tagSchema } from "./common";

const postFields = {
  title: z.string().trim().min(8, "Use at least 8 characters").max(120, "Use at most 120 characters"),
  excerpt: z.string().trim().min(20, "Use at least 20 characters").max(240, "Use at most 240 characters"),
  content: z.string().trim().min(50, "Write at least 50 characters").max(50_000, "Use at most 50,000 characters"),
  communityId: z.string().min(1, "Choose a community").regex(OBJECT_ID, "Invalid community"),
  tags: z
    .array(tagSchema)
    .min(1, "Add at least one topic")
    .max(5, "Add at most 5 topics")
    .transform((tags) => [...new Set(tags)]),
  status: z.enum(["draft", "published"]),
};

// strictObject: a body that carries `author`, `role` or any unknown key is rejected.
export const createPostSchema = z.strictObject(postFields);
export const updatePostSchema = z
  .strictObject(postFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Send at least one field to update");

export const listPostsSchema = z.object({
  search: searchSchema,
  community: slugSchema.optional(),
  topic: tagSchema.optional(),
  author: z.string().trim().toLowerCase().max(40).optional(),
  sort: z.enum(["newest", "popular"]).default("newest"),
  page: pageSchema,
  limit: limitSchema,
});

export type CreatePostInput = z.output<typeof createPostSchema>;
export type UpdatePostInput = z.output<typeof updatePostSchema>;
export type ListPostsQuery = z.output<typeof listPostsSchema>;
