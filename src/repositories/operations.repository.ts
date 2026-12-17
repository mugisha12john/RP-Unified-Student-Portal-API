import { query } from "../config/db";

export async function timetable(limit: number, offset: number) {
  const [data, count] = await Promise.all([
    query(
      `SELECT t.id,t.course_id,t.day,t.start_time,t.end_time,t.room,c.code,c.name
      FROM timetable_slots t JOIN courses c ON c.id=t.course_id ORDER BY t.id LIMIT $1 OFFSET $2`,
      [limit, offset],
    ),
    query<{ total: string }>(
      "SELECT COUNT(*)::text AS total FROM timetable_slots",
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function attendanceMine(
  studentId: number,
  limit: number,
  offset: number,
) {
  const [data, count] = await Promise.all([
    query(
      `SELECT a.id,a.session_date,a.status,e.course_id,c.code,c.name FROM attendance a
      JOIN enrollments e ON e.id=a.enrollment_id JOIN courses c ON c.id=e.course_id
      WHERE e.student_id=$1 ORDER BY a.session_date DESC LIMIT $2 OFFSET $3`,
      [studentId, limit, offset],
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM attendance a JOIN enrollments e ON e.id=a.enrollment_id WHERE e.student_id=$1`,
      [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function recordAttendance(
  lecturerId: number,
  data: { enrollment_id: number; session_date: string; status: string },
) {
  const result = await query(
    `INSERT INTO attendance(enrollment_id,session_date,status)
    SELECT e.id,$3,$4 FROM enrollments e JOIN courses c ON c.id=e.course_id
    WHERE e.id=$1 AND c.lecturer_id=$2 RETURNING id,enrollment_id,session_date,status`,
    [data.enrollment_id, lecturerId, data.session_date, data.status],
  );
  return result.rows[0] ?? null;
}

export async function myRegistrations(
  studentId: number,
  limit: number,
  offset: number,
) {
  const [data, count] = await Promise.all([
    query(
      "SELECT id,academic_year,year_of_study,status,registered_on FROM registrations WHERE student_id=$1 ORDER BY id DESC LIMIT $2 OFFSET $3",
      [studentId, limit, offset],
    ),
    query<{ total: string }>(
      "SELECT COUNT(*)::text AS total FROM registrations WHERE student_id=$1",
      [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function registrationOwned(id: number, studentId: number) {
  const result = await query(
    "SELECT id,student_id,academic_year,year_of_study,status,registered_on FROM registrations WHERE id=$1 AND student_id=$2",
    [id, studentId],
  );
  return result.rows[0] ?? null;
}

export async function latestRegistration(studentId: number) {
  const result = await query(
    "SELECT id,student_id,academic_year,year_of_study,status,registered_on FROM registrations WHERE student_id=$1 ORDER BY registered_on DESC LIMIT 1",
    [studentId],
  );
  return result.rows[0] ?? null;
}

export async function clearanceList(
  studentId: number | null,
  limit: number,
  offset: number,
) {
  const where = studentId === null ? "" : "WHERE student_id=$3";
  const values =
    studentId === null ? [limit, offset] : [limit, offset, studentId];
  const [data, count] = await Promise.all([
    query(
      `SELECT id,student_id,department,status FROM clearances ${where} ORDER BY id DESC LIMIT $1 OFFSET $2`,
      values,
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM clearances ${studentId === null ? "" : "WHERE student_id=$1"}`,
      studentId === null ? [] : [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function evaluate(
  table: "course_evaluations" | "practical_evaluations",
  studentId: number,
  data: Record<string, unknown>,
) {
  const values =
    table === "course_evaluations"
      ? [data.enrollment_id, studentId, data.rating, data.comment]
      : [
          data.enrollment_id,
          studentId,
          data.session_date,
          data.rating,
          data.comment,
        ];
  const result =
    table === "course_evaluations"
      ? await query(
          `INSERT INTO course_evaluations(enrollment_id,rating,comment)
      SELECT e.id,$3,$4 FROM enrollments e WHERE e.id=$1 AND e.student_id=$2
      RETURNING id,enrollment_id,rating,comment`,
          values,
        )
      : await query(
          `INSERT INTO practical_evaluations(enrollment_id,session_date,rating,comment)
      SELECT e.id,$3,$4,$5 FROM enrollments e WHERE e.id=$1 AND e.student_id=$2
      RETURNING id,enrollment_id,session_date,rating,comment`,
          values,
        );
  return result.rows[0] ?? null;
}
