import { query } from "../config/db";
import { notFound } from "../utils/app-error";

export async function listUsers(limit: number, offset: number) {
  const [data, count] = await Promise.all([
    query(
      "SELECT id,reg_number,full_name,email,role,created_at FROM users ORDER BY id DESC LIMIT $1 OFFSET $2",
      [limit, offset],
    ),
    query<{ total: string }>("SELECT COUNT(*)::text AS total FROM users"),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function createUser(data: {
  reg_number?: string | null;
  full_name: string;
  email: string;
  password_hash: string;
  role: string;
}) {
  const result = await query(
    `INSERT INTO users(reg_number,full_name,email,password_hash,role)
    VALUES ($1,$2,$3,$4,$5) RETURNING id,reg_number,full_name,email,role,created_at`,
    [
      data.reg_number ?? null,
      data.full_name,
      data.email,
      data.password_hash,
      data.role,
    ],
  );
  return result.rows[0];
}

export async function updateUser(id: number, data: Record<string, unknown>) {
  const allowed = ["reg_number", "full_name", "email", "role", "password_hash"];
  const fields = Object.keys(data).filter((field) => allowed.includes(field));
  if (!fields.length) {
    const found = await query(
      "SELECT id,reg_number,full_name,email,role,created_at FROM users WHERE id=$1",
      [id],
    );
    if (!found.rowCount) throw notFound();
    return found.rows[0];
  }
  const result = await query(
    `UPDATE users SET ${fields.map((key, i) => `${key}=$${i + 1}`).join(",")}
    WHERE id=$${fields.length + 1} RETURNING id,reg_number,full_name,email,role,created_at`,
    [...fields.map((field) => data[field]), id],
  );
  if (!result.rowCount) throw notFound();
  return result.rows[0];
}
