import { z } from "zod";

export const updateProfileSchema = z.strictObject({
  name: z.string().trim().min(2, "Use at least 2 characters").max(80, "Use at most 80 characters"),
  headline: z.string().trim().max(100, "Use at most 100 characters"),
  bio: z.string().trim().max(500, "Use at most 500 characters"),
  location: z.string().trim().max(80, "Use at most 80 characters"),
  // http(s) only: a javascript: URL here would become a link on a public page.
  website: z.literal("").or(
    z.url({ protocol: /^https?$/, error: "Enter a full URL, such as https://example.com" }).max(200, "Use at most 200 characters"),
  ),
  skills: z
    .array(z.string().trim().min(1).max(30, "Skills can be at most 30 characters"))
    .max(12, "Add at most 12 skills")
    .transform((skills) => [...new Set(skills)]),
});

export type UpdateProfileInput = z.output<typeof updateProfileSchema>;
