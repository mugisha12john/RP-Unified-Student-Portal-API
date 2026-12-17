import { z } from "zod";
import { emptySchema } from "./common";

export const loginBody = z
  .object({ email: z.string().email(), password: z.string().min(8).max(100) })
  .strict();
export const authSchemas = {
  login: { body: loginBody, params: emptySchema, query: emptySchema },
  me: { params: emptySchema, query: emptySchema },
};
