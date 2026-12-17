import * as base from "../repositories/base.repository";
import * as repo from "../repositories/operations.repository";
import { AppError, forbidden } from "../utils/app-error";

export const timetable = (page: number, limit: number) =>
  repo.timetable(limit, (page - 1) * limit);
export const createSlot = (data: Record<string, unknown>) =>
  base.insertRow("timetable_slots", data);
export const updateSlot = (id: number, data: Record<string, unknown>) =>
  base.updateRow("timetable_slots", id, data);
export const deleteSlot = (id: number) => base.deleteRow("timetable_slots", id);
export const attendance = (studentId: number, page: number, limit: number) =>
  repo.attendanceMine(studentId, limit, (page - 1) * limit);

export async function recordAttendance(
  lecturerId: number,
  data: { enrollment_id: number; session_date: string; status: string },
) {
  const result = await repo.recordAttendance(lecturerId, data);
  if (!result)
    throw forbidden("Only the course lecturer can record attendance");
  return result;
}

export const registrations = (studentId: number, page: number, limit: number) =>
  repo.myRegistrations(studentId, limit, (page - 1) * limit);
export const register = (studentId: number, data: Record<string, unknown>) =>
  base.insertRow("registrations", {
    ...data,
    student_id: studentId,
    status: "registered",
  });

export async function proof(id: number, studentId: number) {
  const record = await repo.registrationOwned(id, studentId);
  if (!record)
    throw forbidden("Registration proof is available to its student only");
  return {
    type: "registration_proof",
    generated_at: new Date().toISOString(),
    registration: record,
  };
}

export async function admissionLetter(studentId: number) {
  const registration = await repo.latestRegistration(studentId);
  if (!registration)
    throw new AppError(
      404,
      "NOT_FOUND",
      "No registration is available for an admission letter",
    );
  return {
    type: "admission_letter",
    generated_at: new Date().toISOString(),
    student_id: studentId,
    registration,
  };
}

export async function clearances(
  actorId: number,
  role: string,
  page: number,
  limit: number,
) {
  if (role !== "student" && role !== "admin") throw forbidden();
  return repo.clearanceList(
    role === "admin" ? null : actorId,
    limit,
    (page - 1) * limit,
  );
}

export const createClearance = (
  studentId: number,
  data: Record<string, unknown>,
) =>
  base.insertRow("clearances", {
    ...data,
    student_id: studentId,
    status: "pending",
  });
export const updateClearance = (id: number, status: "cleared" | "rejected") =>
  base.updateRow("clearances", id, { status });

export async function evaluate(
  table: "course_evaluations" | "practical_evaluations",
  studentId: number,
  data: Record<string, unknown>,
) {
  const result = await repo.evaluate(table, studentId, data);
  if (!result)
    throw forbidden(
      "Evaluations can only be submitted for your own enrollment",
    );
  return result;
}
