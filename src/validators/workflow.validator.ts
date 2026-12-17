import { z } from "zod";
import { dateSchema, emptySchema, idParams, paginationQuery } from "./common";

export const workflowSchemas = {
  list: { params: emptySchema, query: paginationQuery },
  permission: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        reason: z.string().min(5).max(3000),
        start_date: dateSchema,
        end_date: dateSchema,
      })
      .strict()
      .refine(
        (v) => v.end_date >= v.start_date,
        "end_date must be on or after start_date",
      ),
  },
  permissionStatus: {
    params: idParams,
    query: emptySchema,
    body: z.object({ status: z.enum(["approved", "rejected"]) }).strict(),
  },
  logbook: { params: emptySchema, query: paginationQuery },
  createLogbook: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        entry_date: dateSchema,
        activity: z.string().min(5).max(10000),
      })
      .strict(),
  },
  updateLogbook: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        entry_date: dateSchema,
        activity: z.string().min(5).max(10000),
      })
      .strict(),
  },
  deleteLogbook: { params: idParams, query: emptySchema, body: emptySchema },
  reviewLogbook: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        status: z.enum(["approved", "rejected"]),
        comment: z.string().max(3000).optional(),
      })
      .strict(),
  },
  attachment: {
    params: idParams,
    query: emptySchema,
    body: z.object({ file_url: z.string().url().max(2048) }).strict(),
  },
};
