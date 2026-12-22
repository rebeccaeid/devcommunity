import { z } from "zod";

export const createCommentSchema = z.strictObject({
  body: z.string().trim().min(2, "Write at least 2 characters").max(2000, "Use at most 2,000 characters"),
});
