import { z } from "zod";
import { dateSchema, emptySchema, idParams, paginationQuery } from "./common";

const slotFields = {
  course_id: z.number().int().positive(),
  day: z.enum([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]),
  start_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
  end_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
  room: z.string().min(1).max(80),
};
const slotCheck = (v: { start_time?: string; end_time?: string }) =>
  !v.start_time || !v.end_time || v.start_time < v.end_time;
export const operationsSchemas = {
  list: { params: emptySchema, query: paginationQuery },
  createSlot: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object(slotFields)
      .strict()
      .refine(slotCheck, "end_time must be after start_time"),
  },
  updateSlot: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        course_id: slotFields.course_id.optional(),
        day: slotFields.day.optional(),
        start_time: slotFields.start_time.optional(),
        end_time: slotFields.end_time.optional(),
        room: slotFields.room.optional(),
      })
      .strict()
      .refine(
        (v) => Object.keys(v).length > 0 && slotCheck(v),
        "Provide valid slot fields",
      ),
  },
  remove: { params: idParams, query: emptySchema, body: emptySchema },
  attendance: { params: emptySchema, query: paginationQuery },
  recordAttendance: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        enrollment_id: z.number().int().positive(),
        session_date: dateSchema,
        status: z.enum(["present", "absent", "excused"]),
      })
      .strict(),
  },
  registrationList: { params: emptySchema, query: paginationQuery },
  register: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        academic_year: z.string().min(4).max(20),
        year_of_study: z.number().int().min(1).max(8),
      })
      .strict(),
  },
  proof: { params: idParams, query: emptySchema },
  letter: { params: emptySchema, query: emptySchema },
  clearanceList: { params: emptySchema, query: paginationQuery },
  clearanceCreate: {
    params: emptySchema,
    query: emptySchema,
    body: z.object({ department: z.string().min(2).max(100) }).strict(),
  },
  clearanceUpdate: {
    params: idParams,
    query: emptySchema,
    body: z.object({ status: z.enum(["cleared", "rejected"]) }).strict(),
  },
  courseEvaluation: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        enrollment_id: z.number().int().positive(),
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(4000).default(""),
      })
      .strict(),
  },
  practicalEvaluation: {
    params: emptySchema,
    query: emptySchema,
    body: z
      .object({
        enrollment_id: z.number().int().positive(),
        session_date: dateSchema,
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(4000).default(""),
      })
      .strict(),
  },
};
