import { z } from "zod";
import { limitSchema, pageSchema, searchSchema, tagSchema } from "./common";

export const listCommunitiesSchema = z.object({
  search: searchSchema,
  topic: tagSchema.optional(),
  page: pageSchema,
  limit: limitSchema.default(12),
});

export const listDevelopersSchema = z.object({
  search: searchSchema,
  page: pageSchema,
  limit: limitSchema.default(12),
});

export const pageQuerySchema = z.object({ page: pageSchema, limit: limitSchema });

export const siteSearchSchema = z.object({
  q: z.string().trim().min(2, "Search for at least 2 characters").max(100),
  page: pageSchema,
  limit: limitSchema,
});

export type ListCommunitiesQuery = z.output<typeof listCommunitiesSchema>;
export type ListDevelopersQuery = z.output<typeof listDevelopersSchema>;

type RawParams = Record<string, string | string[] | undefined>;

/**
 * For pages: a hand-edited URL such as ?page=abc should still show a page, so
 * invalid values are dropped. (Route Handlers reject the same input with a 400.)
 */
export function parsePageParams<T extends z.ZodObject>(schema: T, raw: RawParams): z.output<T> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first) flat[key] = first;
  }
  const result = schema.safeParse(flat);
  if (result.success) return result.data;
  for (const issue of result.error.issues) delete flat[String(issue.path[0])];
  return schema.parse(flat);
}
