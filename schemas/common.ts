import { z } from "zod";

export const OBJECT_ID = /^[0-9a-f]{24}$/i;
export const objectIdSchema = z.string().regex(OBJECT_ID, "Invalid id");

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Invalid slug")
  .max(120);

/** Tags are stored in one form ("Next.js" -> "nextjs") so filters match exactly. */
export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^#+/, "")
    .replace(/\+/g, "p")
    .replace(/#/g, "sharp")
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const tagSchema = z
  .string()
  .transform(normalizeTag)
  .pipe(z.string().min(1, "Use letters or numbers in each topic").max(30, "Topics can be at most 30 characters"));

/** Query strings are all text, may be repeated, and may be nonsense. */
export const pageSchema = z.coerce.number().int().min(1).max(1000).default(1);
export const limitSchema = z.coerce.number().int().min(1).max(50).default(10);
export const searchSchema = z.string().trim().max(100).optional();
