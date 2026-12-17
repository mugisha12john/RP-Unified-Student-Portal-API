import { z } from "zod";

export const emptySchema = z.object({}).strict();
export const idParams = z
  .object({ id: z.coerce.number().int().positive() })
  .strict();
export const paginationQuery = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();
export const roleSchema = z.enum(["student", "lecturer", "admin"]);
export const dateSchema = z.string().date();
