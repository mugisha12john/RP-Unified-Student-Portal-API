import * as base from "../repositories/base.repository";
import * as repo from "../repositories/academics.repository";
import { AppError, forbidden } from "../utils/app-error";

export const listCourses = (page: number, limit: number) =>
  repo.courses(limit, (page - 1) * limit);
export async function createCourse(data: {
  code: string;
  name: string;
  lecturer_id: number;
}) {
  const result = await repo.createCourse(data);
  if (!result)
    throw new AppError(
      400,
      "INVALID_LECTURER",
      "Course lecturer must be an existing lecturer account",
    );
  return result;
}
export async function updateCourse(id: number, data: Record<string, unknown>) {
  if (
    "lecturer_id" in data &&
    !(await repo.lecturerExists(Number(data.lecturer_id)))
  ) {
    throw new AppError(
      400,
      "INVALID_LECTURER",
      "Course lecturer must be an existing lecturer account",
    );
  }
  return base.updateRow("courses", id, data);
}
export const deleteCourse = (id: number) => base.deleteRow("courses", id);
export async function createEnrollment(data: {
  student_id: number;
  course_id: number;
  academic_year: string;
}) {
  const result = await repo.createEnrollment(data);
  if (!result)
    throw new AppError(
      400,
      "INVALID_STUDENT",
      "Enrollment requires an existing student account",
    );
  return result;
}
export const myEnrollments = (id: number, page: number, limit: number) =>
  repo.enrollmentsForStudent(id, limit, (page - 1) * limit);

export async function marks(
  id: number,
  lecturerId: number,
  input: { cat_mark?: number; exam_mark?: number },
) {
  if (!Object.keys(input).length)
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "At least one mark is required",
    );
  const result = await repo.updateMarks(id, lecturerId, input);
  if (!result)
    throw forbidden("Only the course lecturer can update these marks");
  return result;
}
