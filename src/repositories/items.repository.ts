import { query, transaction } from "../config/db";
import { AppError } from "../utils/app-error";

export async function listItems(
  limit: number,
  offset: number,
  filters: { type?: string; status?: string },
) {
  const clauses: string[] = [];
  const values: unknown[] = [];
  if (filters.type) {
    values.push(filters.type);
    clauses.push(`type=$${values.length}`);
  }
  if (filters.status) {
    values.push(filters.status);
    clauses.push(`status=$${values.length}`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  values.push(limit, offset);
  const [data, count] = await Promise.all([
    query(
      `SELECT id,reporter_id,title,description,type,location,status,created_at FROM items ${where} ORDER BY created_at DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM items ${where}`,
      values.slice(0, -2),
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function updateOwnedItem(
  id: number,
  ownerId: number,
  data: Record<string, unknown>,
) {
  const fields = Object.keys(data).filter((key) =>
    ["title", "description", "type", "location"].includes(key),
  );
  const values = fields.map((key) => data[key]);
  const result = await query(
    `UPDATE items SET ${fields.map((key, i) => `${key}=$${i + 1}`).join(",")}
    WHERE id=$${fields.length + 1} AND reporter_id=$${fields.length + 2} AND status='open'
      AND NOT EXISTS (SELECT 1 FROM claims cl WHERE cl.item_id=items.id AND cl.status='pending')
    RETURNING id,reporter_id,title,description,type,location,status,created_at`,
    [...values, id, ownerId],
  );
  return result.rows[0] ?? null;
}

export async function matchingItems(id: number, limit: number, offset: number) {
  const source = await query<{ type: string; title: string; location: string }>(
    "SELECT type,title,location FROM items WHERE id=$1",
    [id],
  );
  if (!source.rowCount) throw new AppError(404, "NOT_FOUND", "Item not found");
  const { type, title, location } = source.rows[0];
  const values = [id, type === "lost" ? "found" : "lost", title, location];
  const [data, count] = await Promise.all([
    query(
      `SELECT id,reporter_id,title,description,type,location,status,created_at FROM items
    WHERE id<>$1 AND type=$2 AND status='open' AND
      (lower(title) LIKE '%' || lower($3) || '%' OR lower($3) LIKE '%' || lower(title) || '%'
       OR lower(location) LIKE '%' || lower($4) || '%' OR lower($4) LIKE '%' || lower(location) || '%')
    ORDER BY created_at DESC LIMIT $5 OFFSET $6`,
      [...values, limit, offset],
    ),
    query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM items
      WHERE id<>$1 AND type=$2 AND status='open' AND
        (lower(title) LIKE '%' || lower($3) || '%' OR lower($3) LIKE '%' || lower(title) || '%'
         OR lower(location) LIKE '%' || lower($4) || '%' OR lower($4) LIKE '%' || lower(location) || '%')`,
      values,
    ),
  ]);
  return { rows: data.rows, total: Number(count.rows[0].total) };
}

export async function createClaim(
  itemId: number,
  claimantId: number,
  proof: string,
) {
  const result = await query(
    `INSERT INTO claims(item_id,claimant_id,proof)
    SELECT id,$2,$3 FROM items WHERE id=$1 AND type='found' AND status='open' AND reporter_id<>$2
    RETURNING id,item_id,claimant_id,proof,status,created_at`,
    [itemId, claimantId, proof],
  );
  return result.rows[0] ?? null;
}

export async function changeClaimStatus(
  claimId: number,
  adminId: number,
  status: "approved" | "rejected",
) {
  return transaction(async (client) => {
    const locked = await client.query(
      `SELECT c.id,c.item_id,c.claimant_id,c.proof,c.status,i.status AS item_status,i.type AS item_type
      FROM claims c JOIN items i ON i.id=c.item_id WHERE c.id=$1 FOR UPDATE OF c,i`,
      [claimId],
    );
    const claim = locked.rows[0];
    if (
      !claim ||
      claim.status !== "pending" ||
      claim.item_status !== "open" ||
      claim.item_type !== "found"
    )
      throw new AppError(
        409,
        "INVALID_STATE",
        "Claim or item is no longer pending",
      );
    const changed = await client.query(
      `UPDATE claims SET status=$1 WHERE id=$2
      RETURNING id,item_id,claimant_id,proof,status,created_at`,
      [status, claimId],
    );
    if (status === "approved") {
      await client.query("UPDATE items SET status='returned' WHERE id=$1", [
        claim.item_id,
      ]);
      await client.query(
        "UPDATE claims SET status='rejected' WHERE item_id=$1 AND id<>$2 AND status='pending'",
        [claim.item_id, claimId],
      );
    }
    return { ...changed.rows[0], reviewed_by: adminId };
  });
}
