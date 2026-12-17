import { query } from "../config/db";

export async function permissions(
  studentId: number | null,
  limit: number,
  offset: number,
) {
  const filter = studentId === null ? "" : "WHERE student_id=$3";
  const values =
    studentId === null ? [limit, offset] : [limit, offset, studentId];
  const [data, count] = await Promise.all([
    query(
      `SELECT id,student_id,reviewer_id,reason,start_date,end_date,status FROM permissions ${filter} ORDER BY id DESC LIMIT $1 OFFSET $2`,
      values,
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM permissions ${studentId === null ? "" : "WHERE student_id=$1"}`,
      studentId === null ? [] : [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function reviewPermission(
  id: number,
  reviewerId: number,
  status: string,
) {
  const result = await query(
    `UPDATE permissions SET reviewer_id=$1,status=$2 WHERE id=$3 AND status='pending'
    RETURNING id,student_id,reviewer_id,reason,start_date,end_date,status`,
    [reviewerId, status, id],
  );
  return result.rows[0] ?? null;
}

export async function logbook(
  studentId: number | null,
  limit: number,
  offset: number,
) {
  const filter = studentId === null ? "" : "WHERE e.student_id=$3";
  const values =
    studentId === null ? [limit, offset] : [limit, offset, studentId];
  const [data, count] = await Promise.all([
    query(
      `SELECT e.id,e.student_id,e.supervisor_id,e.entry_date,e.activity,e.supervisor_comment,e.status,
      COALESCE(json_agg(json_build_object('id',a.id,'file_url',a.file_url)) FILTER (WHERE a.id IS NOT NULL),'[]') AS attachments
      FROM logbook_entries e LEFT JOIN attachments a ON a.logbook_entry_id=e.id ${filter}
      GROUP BY e.id ORDER BY e.entry_date DESC LIMIT $1 OFFSET $2`,
      values,
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM logbook_entries e ${studentId === null ? "" : "WHERE e.student_id=$1"}`,
      studentId === null ? [] : [studentId],
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function updateLogbook(
  id: number,
  studentId: number,
  data: Record<string, unknown>,
) {
  const result = await query(
    `UPDATE logbook_entries SET entry_date=$1,activity=$2 WHERE id=$3 AND student_id=$4 AND status='pending'
    RETURNING id,student_id,supervisor_id,entry_date,activity,supervisor_comment,status`,
    [data.entry_date, data.activity, id, studentId],
  );
  return result.rows[0] ?? null;
}

export async function reviewLogbook(
  id: number,
  reviewerId: number,
  data: { status: string; comment?: string },
) {
  const result = await query(
    `UPDATE logbook_entries SET supervisor_id=$1,status=$2,supervisor_comment=$3 WHERE id=$4 AND status='pending'
    RETURNING id,student_id,supervisor_id,entry_date,activity,supervisor_comment,status`,
    [reviewerId, data.status, data.comment ?? null, id],
  );
  return result.rows[0] ?? null;
}

export async function addAttachment(
  entryId: number,
  studentId: number,
  fileUrl: string,
) {
  const result = await query(
    `INSERT INTO attachments(logbook_entry_id,file_url)
    SELECT id,$3 FROM logbook_entries WHERE id=$1 AND student_id=$2
    RETURNING id,logbook_entry_id,file_url`,
    [entryId, studentId, fileUrl],
  );
  return result.rows[0] ?? null;
}
