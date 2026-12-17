import { query } from "../config/db";

export type Account = {
  id: number;
  email: string;
  full_name: string;
  role: "student" | "lecturer" | "admin";
  password_hash: string;
  reg_number: string | null;
};

export async function findByEmail(email: string) {
  const result = await query<Account>(
    "SELECT id,email,full_name,role,password_hash,reg_number FROM users WHERE email=$1",
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findPublicById(id: number) {
  const result = await query(
    "SELECT id,reg_number,full_name,email,role,created_at FROM users WHERE id=$1",
    [id],
  );
  return result.rows[0] ?? null;
}
