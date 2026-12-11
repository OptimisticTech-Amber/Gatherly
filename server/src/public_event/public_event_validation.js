import { z } from "zod";

export const publicEventSlugSchema = z.object({
  slug: z.string().min(1),
});