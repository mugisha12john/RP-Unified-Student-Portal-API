import * as base from "../repositories/base.repository";
import * as repo from "../repositories/items.repository";
import { forbidden } from "../utils/app-error";

export const list = (
  page: number,
  limit: number,
  filters: { type?: string; status?: string },
) => repo.listItems(limit, (page - 1) * limit, filters);
export const one = (id: number) => base.findRow("items", id);
export const create = (reporterId: number, data: Record<string, unknown>) =>
  base.insertRow("items", { ...data, reporter_id: reporterId, status: "open" });
export async function update(
  id: number,
  reporterId: number,
  data: Record<string, unknown>,
) {
  const result = await repo.updateOwnedItem(id, reporterId, data);
  if (!result) throw forbidden("You can edit only your own open items");
  return result;
}
export async function remove(id: number, reporterId: number) {
  const item = await base.findRow<{ reporter_id: number }>("items", id);
  if (item.reporter_id !== reporterId)
    throw forbidden("You can delete only your own items");
  return base.deleteRow("items", id);
}
export const matches = (id: number, page: number, limit: number) =>
  repo.matchingItems(id, limit, (page - 1) * limit);
export async function claim(itemId: number, claimantId: number, proof: string) {
  const result = await repo.createClaim(itemId, claimantId, proof);
  if (!result)
    throw forbidden(
      "Claims require an open found item reported by someone else",
    );
  return result;
}
export const updateClaim = (
  id: number,
  adminId: number,
  status: "approved" | "rejected",
) => repo.changeClaimStatus(id, adminId, status);
