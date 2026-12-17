import { z } from "zod";
import { emptySchema, idParams, paginationQuery, roleSchema } from "./common";

const fields = {
  reg_number: z.string().min(2).max(40).nullable().optional(),
  full_name: z.string().min(2).max(160),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: roleSchema,
};
export const createUserBody = z
  .object(fields)
  .strict()
  .refine(
    (value) => value.role !== "student" || Boolean(value.reg_number),
    "Student accounts require a registration number",
  );
export const updateUserBody = z
  .object({
    ...fields,
    password: fields.password.optional(),
    full_name: fields.full_name.optional(),
    email: fields.email.optional(),
    role: fields.role.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);
export const userSchemas = {
  list: { params: emptySchema, query: paginationQuery },
  one: { params: idParams, query: emptySchema },
  create: { params: emptySchema, query: emptySchema, body: createUserBody },
  update: { params: idParams, query: emptySchema, body: updateUserBody },
  remove: { params: idParams, query: emptySchema, body: emptySchema },
};
