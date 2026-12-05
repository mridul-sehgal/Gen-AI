import { z } from "zod";
export const ValidationSchema = z
  .object({
    title: z.string().min(1),

    severity: z.enum(["Low", "Medium", "High", "Critical"]),

    module: z.string().min(1),

    summary: z.string().min(1),
  })
  .strict();
