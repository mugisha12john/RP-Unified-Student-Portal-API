import type { Request, Response } from "express";
import * as service from "../services/workflow.service";
import { pagination } from "../utils/pagination";
import { created, success } from "./respond";

function page(req: Request) {
  return req.query as unknown as { page: number; limit: number };
}
function listResult(
  res: Response,
  data: { rows: unknown[]; total: number },
  p: number,
  size: number,
) {
  return success(res, {
    items: data.rows,
    pagination: pagination(p, size, data.total),
  });
}
export async function permissions(req: Request, res: Response) {
  const p = page(req);
  return listResult(
    res,
    await service.permissions(req.user!.id, req.user!.role, p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function createPermission(req: Request, res: Response) {
  return created(res, await service.createPermission(req.user!.id, req.body));
}
export async function permissionStatus(req: Request, res: Response) {
  return success(
    res,
    await service.reviewPermission(
      Number(req.params.id),
      req.user!.id,
      req.body.status,
    ),
  );
}
export async function logbook(req: Request, res: Response) {
  const p = page(req);
  return listResult(
    res,
    await service.logbook(req.user!.id, req.user!.role, p.page, p.limit),
    p.page,
    p.limit,
  );
}
export async function createLogbook(req: Request, res: Response) {
  return created(res, await service.createLogbook(req.user!.id, req.body));
}
export async function updateLogbook(req: Request, res: Response) {
  return success(
    res,
    await service.updateLogbook(Number(req.params.id), req.user!.id, req.body),
  );
}
export async function deleteLogbook(req: Request, res: Response) {
  await service.deleteLogbook(Number(req.params.id), req.user!.id);
  return res.status(204).send();
}
export async function reviewLogbook(req: Request, res: Response) {
  return success(
    res,
    await service.reviewLogbook(Number(req.params.id), req.user!.id, req.body),
  );
}
export async function attachment(req: Request, res: Response) {
  return created(
    res,
    await service.attach(
      Number(req.params.id),
      req.user!.id,
      req.body.file_url,
    ),
  );
}
