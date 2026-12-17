import type { Request, Response } from "express";
import * as service from "../services/items.service";
import { pagination } from "../utils/pagination";
import { created, success } from "./respond";

export async function list(req: Request, res: Response) {
  const q = req.query as unknown as {
    page: number;
    limit: number;
    type?: string;
    status?: string;
  };
  const result = await service.list(q.page, q.limit, {
    type: q.type,
    status: q.status,
  });
  return success(res, {
    items: result.rows,
    pagination: pagination(q.page, q.limit, result.total),
  });
}
export async function one(req: Request, res: Response) {
  return success(res, await service.one(Number(req.params.id)));
}
export async function create(req: Request, res: Response) {
  return created(res, await service.create(req.user!.id, req.body));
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
export async function matches(req: Request, res: Response) {
  const q = req.query as unknown as { page: number; limit: number };
  const result = await service.matches(Number(req.params.id), q.page, q.limit);
  return success(res, {
    items: result.rows,
    pagination: pagination(q.page, q.limit, result.total),
  });
}
export async function claim(req: Request, res: Response) {
  return created(
    res,
    await service.claim(Number(req.params.id), req.user!.id, req.body.proof),
  );
}
export async function claimStatus(req: Request, res: Response) {
  return success(
    res,
    await service.updateClaim(
      Number(req.params.id),
      req.user!.id,
      req.body.status,
    ),
  );
}
