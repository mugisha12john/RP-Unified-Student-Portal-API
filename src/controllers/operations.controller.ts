import type { Request, Response } from "express";
import * as service from "../services/operations.service";
import { pagination } from "../utils/pagination";
import { created, success } from "./respond";

function page(req: Request) {
  return req.query as unknown as { page: number; limit: number };
}
function listResponse(
  res: Response,
  input: { rows: unknown[]; total: number },
  p: number,
  size: number,
) {
  return success(res, {
    items: input.rows,
    pagination: pagination(p, size, input.total),
  });
}
export async function timetable(req: Request, res: Response) {
  const p = page(req);
  return listResponse(
    res,
    await service.timetable(p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function createSlot(req: Request, res: Response) {
  return created(res, await service.createSlot(req.body));
}
export async function updateSlot(req: Request, res: Response) {
  return success(
    res,
    await service.updateSlot(Number(req.params.id), req.body),
  );
}
export async function deleteSlot(req: Request, res: Response) {
  await service.deleteSlot(Number(req.params.id));
  return res.status(204).send();
}
export async function attendance(req: Request, res: Response) {
  const p = page(req);
  return listResponse(
    res,
    await service.attendance(req.user!.id, p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function recordAttendance(req: Request, res: Response) {
  return created(res, await service.recordAttendance(req.user!.id, req.body));
}
export async function registrations(req: Request, res: Response) {
  const p = page(req);
  return listResponse(
    res,
    await service.registrations(req.user!.id, p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function register(req: Request, res: Response) {
  return created(res, await service.register(req.user!.id, req.body));
}
export async function proof(req: Request, res: Response) {
  return success(res, await service.proof(Number(req.params.id), req.user!.id));
}
export async function letter(req: Request, res: Response) {
  return success(res, await service.admissionLetter(req.user!.id));
}
export async function clearances(req: Request, res: Response) {
  const p = page(req);
  return listResponse(
    res,
    await service.clearances(req.user!.id, req.user!.role, p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function createClearance(req: Request, res: Response) {
  return created(res, await service.createClearance(req.user!.id, req.body));
}
export async function updateClearance(req: Request, res: Response) {
  return success(
    res,
    await service.updateClearance(Number(req.params.id), req.body.status),
  );
}
export async function courseEvaluation(req: Request, res: Response) {
  return created(
    res,
    await service.evaluate("course_evaluations", req.user!.id, req.body),
  );
}
export async function practicalEvaluation(req: Request, res: Response) {
  return created(
    res,
    await service.evaluate("practical_evaluations", req.user!.id, req.body),
  );
}
