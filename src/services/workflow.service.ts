import * as base from "../repositories/base.repository";
import * as repo from "../repositories/workflow.repository";
import { forbidden } from "../utils/app-error";

export async function permissions(
  actorId: number,
  role: string,
  page: number,
  limit: number,
) {
  if (role !== "student" && role !== "lecturer") throw forbidden();
  return repo.permissions(
    role === "student" ? actorId : null,
    limit,
    (page - 1) * limit,
  );
}
export const createPermission = (
  studentId: number,
  data: Record<string, unknown>,
) =>
  base.insertRow("permissions", {
    ...data,
    student_id: studentId,
    status: "pending",
  });
export async function reviewPermission(
  id: number,
  reviewerId: number,
  status: string,
) {
  const result = await repo.reviewPermission(id, reviewerId, status);
  if (!result)
    throw forbidden("Permission is missing or has already been reviewed");
  return result;
}
export async function logbook(
  actorId: number,
  role: string,
  page: number,
  limit: number,
) {
  if (role !== "student" && role !== "lecturer") throw forbidden();
  return repo.logbook(
    role === "student" ? actorId : null,
    limit,
    (page - 1) * limit,
  );
}
export const createLogbook = (
  studentId: number,
  data: Record<string, unknown>,
) =>
  base.insertRow("logbook_entries", {
    ...data,
    student_id: studentId,
    status: "pending",
  });
export async function updateLogbook(
  id: number,
  studentId: number,
  data: Record<string, unknown>,
) {
  const result = await repo.updateLogbook(id, studentId, data);
  if (!result)
    throw forbidden("You can edit only your own pending logbook entries");
  return result;
}
export async function deleteLogbook(id: number, studentId: number) {
  const entry = await base.findRow<{ student_id: number; status: string }>(
    "logbook_entries",
    id,
  );
  if (entry.student_id !== studentId || entry.status !== "pending")
    throw forbidden("You can delete only your own pending logbook entries");
  return base.deleteRow("logbook_entries", id);
}
export async function reviewLogbook(
  id: number,
  reviewerId: number,
  data: { status: string; comment?: string },
) {
  const result = await repo.reviewLogbook(id, reviewerId, data);
  if (!result)
    throw forbidden("Logbook entry is missing or has already been reviewed");
  return result;
}
export async function attach(
  entryId: number,
  studentId: number,
  fileUrl: string,
) {
  const result = await repo.addAttachment(entryId, studentId, fileUrl);
  if (!result)
    throw forbidden(
      "Attachments can only be added to your own logbook entries",
    );
  return result;
}
