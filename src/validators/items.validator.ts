import { z } from "zod";
import { emptySchema, idParams, paginationQuery } from "./common";

const itemFields = {
  title: z.string().min(2).max(160),
  description: z.string().min(2).max(10000),
  type: z.enum(["lost", "found"]),
  location: z.string().min(2).max(160),
};
export const itemSchemas = {
  list: {
    params: emptySchema,
    query: paginationQuery
      .extend({
        type: itemFields.type.optional(),
        status: z.enum(["open", "returned"]).optional(),
      })
      .strict(),
  },
  one: { params: idParams, query: emptySchema },
  create: {
    params: emptySchema,
    query: emptySchema,
    body: z.object(itemFields).strict(),
  },
  update: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        title: itemFields.title.optional(),
        description: itemFields.description.optional(),
        type: itemFields.type.optional(),
        location: itemFields.location.optional(),
      })
      .strict()
      .refine((v) => Object.keys(v).length > 0),
  },
  remove: { params: idParams, query: emptySchema, body: emptySchema },
  matches: { params: idParams, query: paginationQuery },
  claim: {
    params: idParams,
    query: emptySchema,
    body: z.object({ proof: z.string().min(5).max(5000) }).strict(),
  },
  claimStatus: {
    params: idParams,
    query: emptySchema,
    body: z.object({ status: z.enum(["approved", "rejected"]) }).strict(),
  },
};
