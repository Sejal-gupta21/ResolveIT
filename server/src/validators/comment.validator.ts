import { z } from "zod";

export const createCommentSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Comment message cannot be empty")
    .max(5000, "Comment message must not exceed 5000 characters"),
  isInternal: z.boolean().optional().default(false),
});
