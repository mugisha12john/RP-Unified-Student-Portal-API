import { query } from "../config/db";

export async function courses(limit: number, offset: number) {
  const [data, count] = await Promise.all([
    query(
      `SELECT c.id,c.code,c.name,c.lecturer_id,u.full_name AS lecturer_name
      FROM courses c JOIN users u ON u.id=c.lecturer_id ORDER BY c.id LIMIT $1 OFFSET $2`,
      [limit, offset],
    ),
    query<{ total: string }>("SELECT COUNT(*)::text AS total FROM courses"),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function createCourse(data: {
  code: string;
  name: string;
  lecturer_id: number;
}) {
  const result = await query(
    `INSERT INTO courses(code,name,lecturer_id)
    SELECT $1,$2,u.id FROM users u WHERE u.id=$3 AND u.role='lecturer'
    RETURNING id,code,name,lecturer_id`,
    [data.code, data.name, data.lecturer_id],
  );
  return result.rows[0] ?? null;
}

export async function lecturerExists(id: number) {
  const result = await query(
    "SELECT 1 FROM users WHERE id=$1 AND role='lecturer'",
    [id],
  );
  return Boolean(result.rowCount);
}

export async function createEnrollment(data: {
  student_id: number;
  course_id: number;
  academic_year: string;
}) {
  const result = await query(
    `INSERT INTO enrollments(student_id,course_id,academic_year)
    SELECT u.id,$2,$3 FROM users u WHERE u.id=$1 AND u.role='student'
    RETURNING id,student_id,course_id,academic_year,cat_mark,exam_mark`,
    [data.student_id, data.course_id, data.academic_year],
  );
  return result.rows[0] ?? null;
}

export async function enrollmentsForStudent(
  studentId: number,
  limit: number,
  offset: number,
) {
  const [data, count] = await Promise.all([
    query(
      `SELECT e.id,e.academic_year,e.cat_mark,e.exam_mark,c.id AS course_id,c.code,c.name
      FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=$1
      ORDER BY e.id DESC LIMIT $2 OFFSET $3`,
      [studentId, limit, offset],
    ),
    query<{ total: string }>(
      "SELECT COUNT(*)::text AS total FROM enrollments WHERE student_id=$1",
      [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function updateMarks(
  id: number,
  lecturerId: number,
  marks: { cat_mark?: number; exam_mark?: number },
) {
  const fields = Object.keys(marks);
  const values = Object.values(marks);
  const set = fields.map((field, i) => `${field}=$${i + 1}`).join(",");
  const result = await query(
    `UPDATE enrollments e SET ${set} FROM courses c
    WHERE e.course_id=c.id AND e.id=$${values.length + 1} AND c.lecturer_id=$${values.length + 2}
    RETURNING e.id,e.student_id,e.course_id,e.academic_year,e.cat_mark,e.exam_mark`,
    [...values, id, lecturerId],
  );
  return result.rows[0] ?? null;
}
