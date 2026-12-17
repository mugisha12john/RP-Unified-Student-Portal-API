import { query } from "../config/db";
import type { QueryResultRow } from "pg";
import { notFound } from "../utils/app-error";

export type Table =
  | "users"
  | "courses"
  | "enrollments"
  | "timetable_slots"
  | "attendance"
  | "registrations"
  | "clearances"
  | "course_evaluations"
  | "practical_evaluations"
  | "permissions"
  | "logbook_entries"
  | "attachments"
  | "items"
  | "claims";

const columns: Record<Table, string[]> = {
  users: ["id", "reg_number", "full_name", "email", "role", "created_at"],
  courses: ["id", "code", "name", "lecturer_id"],
  enrollments: [
    "id",
    "student_id",
    "course_id",
    "academic_year",
    "cat_mark",
    "exam_mark",
  ],
  timetable_slots: ["id", "course_id", "day", "start_time", "end_time", "room"],
  attendance: ["id", "enrollment_id", "session_date", "status"],
  registrations: [
    "id",
    "student_id",
    "academic_year",
    "year_of_study",
    "status",
    "registered_on",
  ],
  clearances: ["id", "student_id", "department", "status"],
  course_evaluations: ["id", "enrollment_id", "rating", "comment"],
  practical_evaluations: [
    "id",
    "enrollment_id",
    "session_date",
    "rating",
    "comment",
  ],
  permissions: [
    "id",
    "student_id",
    "reviewer_id",
    "reason",
    "start_date",
    "end_date",
    "status",
  ],
  logbook_entries: [
    "id",
    "student_id",
    "supervisor_id",
    "entry_date",
    "activity",
    "supervisor_comment",
    "status",
  ],
  attachments: ["id", "logbook_entry_id", "file_url"],
  items: [
    "id",
    "reporter_id",
    "title",
    "description",
    "type",
    "location",
    "status",
    "created_at",
  ],
  claims: ["id", "item_id", "claimant_id", "proof", "status", "created_at"],
};

export async function listRows<T extends QueryResultRow>(
  table: Table,
  limit: number,
  offset: number,
) {
  const result = await query<T>(
    `SELECT ${columns[table].join(",")} FROM ${table} ORDER BY id DESC LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  const count = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM ${table}`,
  );
  return { rows: result.rows, total: Number(count.rows[0].total) };
}

export async function findRow<T extends QueryResultRow>(
  table: Table,
  id: number,
) {
  const result = await query<T>(
    `SELECT ${columns[table].join(",")} FROM ${table} WHERE id=$1`,
    [id],
  );
  if (!result.rowCount) throw notFound();
  return result.rows[0];
}

export async function insertRow<T extends QueryResultRow>(
  table: Table,
  data: Record<string, unknown>,
) {
  const allowed = columns[table].filter(
    (column) => column !== "id" && column !== "created_at",
  );
  const keys = Object.keys(data).filter((key) => allowed.includes(key));
  if (!keys.length) throw new Error("No insertable fields");
  const params = keys.map((key) => data[key]);
  const sql = `INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(",")}) RETURNING ${columns[table].join(",")}`;
  const result = await query<T>(sql, params);
  return result.rows[0];
}

export async function updateRow<T extends QueryResultRow>(
  table: Table,
  id: number,
  data: Record<string, unknown>,
) {
  const allowed = columns[table].filter(
    (column) => !["id", "created_at"].includes(column),
  );
  const keys = Object.keys(data).filter((key) => allowed.includes(key));
  if (!keys.length) return findRow<T>(table, id);
  const values = keys.map((key) => data[key]);
  const result = await query<T>(
    `UPDATE ${table} SET ${keys.map((key, i) => `${key}=$${i + 1}`).join(",")} WHERE id=$${keys.length + 1} RETURNING ${columns[table].join(",")}`,
    [...values, id],
  );
  if (!result.rowCount) throw notFound();
  return result.rows[0];
}

export async function deleteRow(table: Table, id: number) {
  const result = await query(`DELETE FROM ${table} WHERE id=$1`, [id]);
  if (!result.rowCount) throw notFound();
}
