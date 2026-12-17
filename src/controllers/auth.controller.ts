import type { Request, Response } from "express";
import * as service from "../services/auth.service";
import { success } from "./respond";

export async function login(req: Request, res: Response) {
  return success(res, await service.login(req.body.email, req.body.password));
}

export async function me(req: Request, res: Response) {
  return success(res, await service.me(req.user!.id));
}
