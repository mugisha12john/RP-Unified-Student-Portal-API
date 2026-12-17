import type { Request, Response } from "express";
import * as service from "../services/users.service";
import * as base from "../repositories/base.repository";
import { pagination } from "../utils/pagination";
import { created, success } from "./respond";

export async function list(req: Request, res: Response) {
  const { page, limit } = req.query as unknown as {
    page: number;
    limit: number;
  };
  const result = await service.list(page, limit);
  return success(res, {
    items: result.rows,
    pagination: pagination(page, limit, result.total),
  });
}
export async function one(req: Request, res: Response) {
  return success(res, await base.findRow("users", Number(req.params.id)));
}
export async function create(req: Request, res: Response) {
  return created(res, await service.create(req.body));
}
export async function update(req: Request, res: Response) {
  return success(
    res,
    await service.update(Number(req.params.id), req.user!.id, req.body),
  );
}
export async function remove(req: Request, res: Response) {
  await service.remove(Number(req.params.id), req.user!.id);
  return res.status(204).send();
}
