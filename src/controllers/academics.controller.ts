import type { Request, Response } from "express";
import * as service from "../services/academics.service";
import { pagination } from "../utils/pagination";
import { created, success } from "./respond";

function page(req: Request) {
  return req.query as unknown as { page: number; limit: number };
}
export async function listCourses(req: Request, res: Response) {
  const { page: p, limit } = page(req);
  const result = await service.listCourses(p, limit);
  return success(res, {
    items: result.rows,
    pagination: pagination(p, limit, result.total),
  });
}
export async function createCourse(req: Request, res: Response) {
  return created(res, await service.createCourse(req.body));
}
export async function updateCourse(req: Request, res: Response) {
  return success(
    res,
    await service.updateCourse(Number(req.params.id), req.body),
  );
}
export async function deleteCourse(req: Request, res: Response) {
  await service.deleteCourse(Number(req.params.id));
  return res.status(204).send();
}
export async function enroll(req: Request, res: Response) {
  return created(res, await service.createEnrollment(req.body));
}
export async function myEnrollments(req: Request, res: Response) {
  const { page: p, limit } = page(req);
  const result = await service.myEnrollments(req.user!.id, p, limit);
  return success(res, {
    items: result.rows,
    pagination: pagination(p, limit, result.total),
  });
}
export async function marks(req: Request, res: Response) {
  return success(
    res,
    await service.marks(Number(req.params.id), req.user!.id, req.body),
  );
}
