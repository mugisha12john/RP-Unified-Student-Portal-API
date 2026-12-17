import { z } from "zod";
import { emptySchema, idParams, paginationQuery } from "./common";

const courseBody = {
  code: z.string().min(2).max(30),
  name: z.string().min(2).max(160),
  lecturer_id: z.number().int().positive(),
};
const enrollmentBody = {
  student_id: z.number().int().positive(),
  course_id: z.number().int().positive(),
  academic_year: z.string().min(4).max(20),
};
export const academicSchemas = {
  list: { params: emptySchema, query: paginationQuery },
  createCourse: {
    params: emptySchema,
    query: emptySchema,
    body: z.object(courseBody).strict(),
  },
  updateCourse: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        code: courseBody.code.optional(),
        name: courseBody.name.optional(),
        lecturer_id: courseBody.lecturer_id.optional(),
      })
      .strict()
      .refine((v) => Object.keys(v).length > 0),
  },
  deleteCourse: { params: idParams, query: emptySchema, body: emptySchema },
  enrollment: {
    params: emptySchema,
    query: emptySchema,
    body: z.object(enrollmentBody).strict(),
  },
  myEnrollments: { params: emptySchema, query: paginationQuery },
  marks: {
    params: idParams,
    query: emptySchema,
    body: z
      .object({
        cat_mark: z.number().min(0).max(100).optional(),
        exam_mark: z.number().min(0).max(100).optional(),
      })
      .strict()
      .refine((v) => Object.keys(v).length > 0),
  },
};
